// Made by clients/batkol/apps-script/build.mjs. Change the sources, not this file.
const CRM = (() => {
/**
 * CRM API on top of one Google Sheet. The same file is installed for every client, unchanged.
 *
 * INSTALL (once per client)
 *   1. In the client's Google Sheet: Extensions > Apps Script, paste this file.
 *   2. Project Settings > Script Properties: add NOTIFY_EMAILS (comma separated) to get an email per new lead. Optional.
 *   3. Run `setup` and approve. Copy the token from the log to the site's server settings as SHEET_TOKEN.
 *   4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *      Put the URL in the site's server settings as SHEET_URL.
 * "Anyone" is needed because the site's server has no Google login. Every request must carry the secret token,
 * and only the site's server knows it: the browser never talks to this script directly.
 *
 * HOW DATA IS KEPT SAFE
 *   - One writer at a time: every action that writes runs inside LockService, and changes are flushed before the lock opens.
 *   - No silent overwrites: an update carries the `updated_at` the user was looking at. If the row changed since, nothing is
 *     written and the current row is returned, so the dashboard can ask the user.
 *   - No doubles: ids come from the client and each change has an `opId`, so a retry after a lost reply is harmless.
 *   - Nothing is lost: deleted rows move to a hidden tab and can be restored.
 *   - The sheet and the dashboard are equal: whatever people type, paste, sort or delete in the sheet reaches the dashboard.
 *     Every row keeps a checksum of what the system last saw. A row that no longer matches was changed by hand, by another
 *     script or by an undo; the next request gives it a new `updated_at` (and an id, if it is new). See `repair`.
 *   - People may move rows while a request runs: just before writing, the script checks that the rows are where it read them.
 *
 * COLUMNS come from dashboard.config.ts, sent by the site's server with `syncSchema`. Each header cell has a note with its
 * permanent key, so people may rename, move or add columns in the sheet without breaking anything.
 *
 * REQUEST   POST { token, action, actor?, ... }
 * RESPONSE  { ok: true, ... }  or  { ok: false, error, message?, retryable? }
 *   bootstrap                       -> { schemaHash, serverTime, sheetUrls, leads, customers }
 *   changes      { since }          -> { serverTime, leads, customers, deleted, counts }
 *   timeline     { entity, id }     -> { items }
 *   mutate       { ops }            -> { results }   one result per op, in order
 *       { opId, type: 'create',  entity, id, values }
 *       { opId, type: 'update',  entity, id, baseUpdatedAt, values }
 *       { opId, type: 'delete',  entity, id, baseUpdatedAt }
 *       { opId, type: 'restore', entity, id }
 *       { opId, type: 'convert', id, baseUpdatedAt, leadValues, customerId, customerValues }
 *       { opId, type: 'note',    entity, id, activityId, kind, text }
 *   importRows   { entity, rows: [{ id, values }] }  -> { added, skipped, invalid }
 *   submitLead   { submissionId, values }            -> { id, pushSubscriptions }   called by the site's contact form
 *   syncSchema   { schema }         -> { schemaHash }
 *   tasks        { ops: [{ type: 'add' | 'edit' | 'remove', id, created_at, customer, text, due }] }  -> { tasks }   every task, after the changes
 *   pushSubscribe { subscription } · pushUnsubscribe { endpoint } · pushList
 */

const LOCK_WAIT_MS = 25000;
const MAX_OPS = 500;
const MAX_IMPORT_ROWS = 2000;
const MAX_TEXT = 10000; // a cell holds up to 50,000 characters
const NOTE_PREFIX = 'key:'; // header notes: "key:phone"

// Raise when the columns below change: sheets that already exist then get the new ones by themselves.
const SYSTEM_VERSION = '2';
// Columns that every tab has, and the hidden ones of leads and customers.
const SYSTEM_FIELDS = [
  { key: 'id', label: 'מזהה', type: 'system' },
  { key: 'created_at', label: 'נוצר', type: 'datetime' },
  { key: 'updated_at', label: 'עודכן', type: 'system' },
];
const CHECKSUM = { key: 'checksum', label: 'בקרה', type: 'system' };
const HIDDEN_FIELDS = {
  leads: [{ key: 'customer_id', label: 'מזהה לקוח', type: 'system' }, CHECKSUM],
  customers: [{ key: 'lead_id', label: 'מזהה ליד', type: 'system' }, CHECKSUM],
};
const HIDDEN_KEYS = ['id', 'updated_at', 'customer_id', 'lead_id', 'checksum'];

// Tabs the system keeps for itself.
const INTERNAL = {
  activities: {
    tab: 'פעילות',
    fields: [
      { key: 'entity', label: 'סוג רשומה', type: 'system' },
      { key: 'record_id', label: 'מזהה רשומה', type: 'system' },
      { key: 'kind', label: 'פעולה', type: 'text' },
      { key: 'text', label: 'תוכן', type: 'textarea' },
      { key: 'actor', label: 'מי', type: 'text' },
    ],
  },
  trash: {
    tab: 'נמחקו',
    fields: [
      { key: 'entity', label: 'סוג רשומה', type: 'system' },
      { key: 'record_id', label: 'מזהה רשומה', type: 'system' },
      { key: 'data', label: 'תוכן', type: 'textarea', max: 49000 },
      { key: 'actor', label: 'מי', type: 'text' },
    ],
  },
};
const ACTIVITY_KINDS = ['note', 'call', 'whatsapp', 'email'];

// ============================================================ Entry points

const ACTIONS = {
  // reads
  bootstrap: { run: bootstrap_, lock: false },
  changes: { run: changes_, lock: false },
  timeline: { run: timeline_, lock: false },
  pushList: { run: () => ({ subscriptions: pushList_() }), lock: false },
  // writes
  mutate: { run: mutate_, lock: true },
  importRows: { run: importRows_, lock: true },
  submitLead: { run: submitLead_, lock: true, after: emailNewLead_ },
  syncSchema: { run: syncSchema_, lock: true },
  tasks: { run: tasks_, lock: true },
  pushSubscribe: { run: pushSubscribe_, lock: true },
  pushUnsubscribe: { run: pushUnsubscribe_, lock: true },
};

function doPost(e) {
  let request;
  try {
    request = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ ok: false, error: 'bad-json' });
  }
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || !request || request.token !== token) return reply_({ ok: false, error: 'forbidden' });
  return reply_(handle_(request));
}

/** Opening the URL in a browser shows that the deployment works, and nothing else. */
function doGet() {
  return reply_({ ok: true, service: 'crm-sheet' });
}

function handle_(request) {
  const action = Object.prototype.hasOwnProperty.call(ACTIONS, request.action) ? ACTIONS[request.action] : null;
  if (!action) return { ok: false, error: 'unknown-action' };
  try {
    if (request.action !== 'syncSchema') upgrade_();
    const result = action.lock ? withLock_(() => action.run(request)) : action.run(request);
    if (action.after) action.after(request, result); // slow extras, after the lock is released
    return Object.assign({ ok: true }, result);
  } catch (err) {
    if (err instanceof ApiError) return Object.assign({ ok: false, error: err.code }, err.details);
    console.error(err && err.stack ? err.stack : err);
    return { ok: false, error: 'server-error', message: String((err && err.message) || err), retryable: true };
  }
}

/** Runs `work` alone: no other request can write at the same time. */
function withLock_(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LOCK_WAIT_MS)) throw new ApiError('busy', { retryable: true });
  try {
    const result = work();
    SpreadsheetApp.flush(); // everything is really in the sheet before the next writer starts
    return result;
  } finally {
    lock.releaseLock();
  }
}

/** Run once from the editor. Safe to run again: it keeps the existing token. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  MailApp.getRemainingDailyQuota(); // makes Google ask for the email permission now, not on the first lead
  console.log('SHEET_TOKEN = ' + props.getProperty('TOKEN'));
}

// ============================================================ Reads

/** Leads and customers, after giving the rows that people touched in the sheet what they need. */
function readRecords_() {
  const open = () => entities_().map(openTable_);
  let tables = open();
  if (tables.some((t) => t.broken().length)) {
    withLock_(() => { tables = open(); tables.forEach((t) => t.repair()); });
  }
  return { leads: tables[0], customers: tables[1] || null };
}

function bootstrap_() {
  const schemaHash = PropertiesService.getScriptProperties().getProperty('SCHEMA_HASH');
  const serverTime = new Date().toISOString(); // taken before reading, so nothing written meanwhile is missed later
  if (!schemaHash) return { schemaHash: null, serverTime, leads: [], customers: [] };
  const { leads, customers } = readRecords_();
  const url = SpreadsheetApp.getActiveSpreadsheet().getUrl().split('#')[0];
  const link = (table) => url + '#gid=' + table.sheet.getSheetId();
  const sheetUrls = customers ? { leads: link(leads), customers: link(customers) } : { leads: link(leads) };
  return { schemaHash, serverTime, sheetUrls, leads: leads.all(), customers: customers ? customers.all() : [] };
}

/** What changed since `since`. If `counts` differs from what the dashboard holds, it reloads (rows deleted by hand). */
function changes_(request) {
  const since = String(request.since || '');
  if (!/^\d{4}-\d\d-\d\dT/.test(since)) throw new ApiError('invalid', { message: 'since' });
  const serverTime = new Date().toISOString();
  const tables = readRecords_();
  const [leads, customers] = [tables.leads.all(), tables.customers ? tables.customers.all() : []];
  const recent = (r) => r.updated_at >= since;
  return {
    serverTime,
    leads: leads.filter(recent),
    customers: customers.filter(recent),
    deleted: openTable_('trash').all().filter(recent).map((t) => ({ entity: t.entity, id: t.record_id })),
    counts: { leads: leads.length, customers: customers.length },
  };
}

function timeline_(request) {
  const items = openTable_('activities').all()
    .filter((a) => a.record_id === request.id && a.entity === request.entity)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  return { items };
}

// ============================================================ Writes

function mutate_(request) {
  const ops = request.ops;
  if (!Array.isArray(ops) || !ops.length || ops.length > MAX_OPS) throw new ApiError('invalid', { message: 'ops' });
  const cache = CacheService.getScriptCache();
  const cacheKeys = ops.map((op) => 'op:' + String((op && op.opId) || '').slice(0, 100));
  const seen = cache.getAll(cacheKeys);
  const context = newContext_(request);
  const done = {};

  const results = ops.map((op, i) => {
    if (!op || !op.opId) return { ok: false, error: 'invalid', message: 'opId' };
    if (seen[cacheKeys[i]]) return JSON.parse(seen[cacheKeys[i]]); // a retry: the first attempt did succeed
    if (done[cacheKeys[i]]) return JSON.parse(done[cacheKeys[i]]);
    const run = Object.prototype.hasOwnProperty.call(OPERATIONS, op.type) ? OPERATIONS[op.type] : null;
    let result;
    try {
      if (!run) throw new ApiError('invalid', { message: 'type' });
      result = Object.assign({ opId: op.opId, ok: true }, run(op, context));
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      return Object.assign({ opId: op.opId, ok: false, error: err.code }, err.details);
    }
    const text = JSON.stringify(result);
    if (text.length < 30000) done[cacheKeys[i]] = text; // the cache refuses values over 100 KB
    return result;
  });

  context.finish();
  SpreadsheetApp.flush(); // only remember a change as done once it is in the sheet
  if (Object.keys(done).length) cache.putAll(done, 21600);
  return { results };
}

/** Tables opened once per request, and the row deletions that must wait until all other writes are done. */
function newContext_(request) {
  const tables = {};
  return {
    actor: clip_(request.actor, 80),
    firstBase: {}, // row id -> the updated_at it had when this request first changed it
    table(entity) {
      if (!tables[entity]) {
        tables[entity] = openTable_(entity);
        if (!INTERNAL[entity]) tables[entity].repair(); // so an edit by hand is a conflict, and not overwritten
      }
      return tables[entity];
    },
    finish() { Object.keys(tables).forEach((k) => tables[k].removeMarkedRows()); },
  };
}

const OPERATIONS = {
  create(op, context) {
    const table = context.table(entity_(op.entity));
    const id = id_(op.id);
    if (table.has(id)) return { row: table.get(id) }; // already created by an earlier attempt
    return { row: table.insert(id, op.values || {}) };
  },

  update(op, context) {
    const entity = entity_(op.entity);
    const table = context.table(entity);
    const before = table.need(op.id);
    if (table.sameValues(op.id, op.values)) return { row: before }; // nothing to change, or an earlier attempt already did it
    checkVersion_(op, before, context);
    const row = table.write(op.id, op.values);
    logStatus_(context, entity, before, row, table);
    return { row };
  },

  delete(op, context) {
    const entity = entity_(op.entity);
    const table = context.table(entity);
    if (!table.has(op.id)) return { id: op.id }; // already gone
    const row = table.get(op.id);
    checkVersion_(op, row, context);
    context.table('trash').insert(Utilities.getUuid(), { entity, record_id: row.id, data: JSON.stringify(row), actor: context.actor });
    table.markRemoved(op.id);
    return { id: op.id };
  },

  restore(op, context) {
    const entity = entity_(op.entity);
    const table = context.table(entity);
    if (table.has(op.id)) return { row: table.get(op.id) };
    const trash = context.table('trash');
    const found = trash.all().filter((t) => t.record_id === op.id && t.entity === entity).pop();
    if (!found) throw new ApiError('not-found');
    const row = table.insert(op.id, JSON.parse(found.data), { lenient: true });
    trash.markRemoved(found.id);
    return { row };
  },

  /** Lead -> customer in one step: either both rows change or neither does. */
  convert(op, context) {
    const leads = context.table('leads');
    const customers = context.table('customers');
    const lead = leads.need(op.id);
    if (lead.customer_id && customers.has(lead.customer_id)) return { lead, customer: customers.get(lead.customer_id) };
    checkVersion_(op, lead, context);
    const customerId = id_(op.customerId);
    if (customers.has(customerId)) throw new ApiError('invalid', { message: 'customerId' });
    const leadValues = Object.assign({}, op.leadValues, { customer_id: customerId });
    leads.check(leadValues); // both are checked before either is written
    const customer = customers.insert(customerId, Object.assign({}, op.customerValues, { lead_id: lead.id }));
    const updated = leads.write(op.id, leadValues);
    logStatus_(context, 'leads', lead, updated, leads);
    log_(context, 'customers', customerId, 'converted', '');
    return { lead: updated, customer };
  },

  note(op, context) {
    const entity = entity_(op.entity);
    context.table(entity).need(op.id);
    if (ACTIVITY_KINDS.indexOf(op.kind) < 0) throw new ApiError('invalid', { message: 'kind' });
    const activities = context.table('activities');
    const activityId = id_(op.activityId);
    if (activities.has(activityId)) return { activity: activities.get(activityId) };
    return { activity: log_(context, entity, op.id, op.kind, op.text, activityId) };
  },
};

/** Optimistic concurrency: refuse the write if the row is no longer the one the user was looking at. */
function checkVersion_(op, current, context) {
  const first = context.firstBase[current.id];
  if (op.baseUpdatedAt && (op.baseUpdatedAt === current.updated_at || op.baseUpdatedAt === first)) {
    if (!first) context.firstBase[current.id] = op.baseUpdatedAt; // later changes to this row in the same request are ours
    return;
  }
  throw new ApiError('conflict', { current });
}

function log_(context, entity, recordId, kind, text, activityId) {
  return context.table('activities').insert(activityId || Utilities.getUuid(), { entity, record_id: recordId, kind, text, actor: context.actor });
}

function logStatus_(context, entity, before, after, table) {
  if (before.status === after.status) return;
  log_(context, entity, after.id, 'status', table.label('status', before.status) + ' ← ' + table.label('status', after.status));
}

/** Bulk insert. Rows that can't be saved are reported with the reason, and the rest go in. */
function importRows_(request) {
  const table = openTable_(entity_(request.entity));
  const rows = request.rows;
  if (!Array.isArray(rows) || !rows.length || rows.length > MAX_IMPORT_ROWS) throw new ApiError('invalid', { message: 'rows' });
  const invalid = [];
  const ready = [];
  const ids = {};
  let skipped = 0;
  rows.forEach((row, index) => {
    try {
      const id = id_(row && row.id);
      if (table.has(id) || ids[id]) { skipped++; return; }
      ready.push(table.prepare(id, (row && row.values) || {}));
      ids[id] = true;
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      invalid.push(Object.assign({ index }, err.details));
    }
  });
  table.append(ready);
  return { added: ready.length, skipped, invalid };
}

/** A lead from the website. A value that doesn't fit its column is kept as a note: a lead is never refused or cut. */
function submitLead_(request) {
  const context = newContext_({ actor: 'website' });
  const leads = context.table('leads');
  const id = id_(request.submissionId);
  let added = false;
  if (!leads.has(id)) {
    const problems = [];
    leads.insert(id, request.values || {}, { lenient: true, problems });
    if (problems.length) log_(context, 'leads', id, 'note', problems.join('\n'));
    added = true;
  }
  return { id, added, pushSubscriptions: pushList_() };
}

function emailNewLead_(request, result) {
  const to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAILS');
  if (!to || !result.added) return;
  try {
    const lead = openTable_('leads').get(result.id);
    const lines = schema_('leads').fields
      .filter((f) => lead[f.key] !== '' && lead[f.key] !== null && f.key !== 'status')
      .map((f) => '<tr><td style="padding:6px 12px;color:#666;vertical-align:top">' + escape_(f.label) + '</td><td style="padding:6px 12px;white-space:pre-wrap">' + escape_(labelOf_(f, lead[f.key])) + '</td></tr>');
    MailApp.sendEmail({
      to,
      subject: 'ליד חדש מהאתר: ' + (lead.name || lead.phone || ''),
      htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px"><h2>ליד חדש מהאתר</h2><table>' + lines.join('') + '</table></div>',
    });
  } catch (err) {
    console.error('email failed: ' + err); // the lead is already saved
  }
}

// ============================================================ Tables

/**
 * One tab, read once and kept in memory for the request.
 * Records are plain objects by field key; `write` touches only the cells that change.
 */
function openTable_(entity) {
  const schema = schema_(entity);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(schema.tab);
  if (!sheet) throw new ApiError('schema-mismatch', { message: 'missing tab: ' + schema.tab });
  const fields = allFields_(entity, schema);
  const byKey = {};
  fields.forEach((f) => { byKey[f.key] = f; });
  const header = readHeader_(sheet);
  const cols = header.cols;
  const missing = fields.filter((f) => cols[f.key] === undefined).map((f) => f.label);
  if (missing.length) throw new ApiError('schema-mismatch', { message: 'missing columns: ' + missing.join(', ') });

  const lastRow = sheet.getLastRow();
  const cells = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, header.width).getValues() : [];
  const index = {}; // id -> position in cells
  // A row whose cells were cleared by hand counts as deleted, although its hidden id is still there.
  cells.forEach((row, i) => { const id = String(row[cols.id] || ''); if (id && index[id] === undefined && !isBlankRow_(row, cols)) index[id] = i; });
  const removed = {};

  const toRecord = (row) => {
    const record = {};
    fields.forEach((f) => { if (f !== CHECKSUM) record[f.key] = fromCell_(f, row[cols[f.key]]); });
    return record;
  };
  const known = (values) => Object.keys(values || {}).filter((k) => byKey[k] && k !== 'id' && k !== 'created_at' && k !== 'updated_at' && k !== 'checksum');

  /** Someone may sort, insert or delete rows while we work. Then nothing is written, and the dashboard tries again. */
  const assertInPlace = () => {
    const same = sheet.getLastRow() <= cells.length + 1 &&
      (!cells.length || sheet.getRange(2, cols.id + 1, cells.length, 1).getValues().every((r, i) => String(r[0]) === String(cells[i][cols.id])));
    if (!same) throw new Error('rows moved in the sheet during the request');
  };
  let checked = false;
  const beforeWrite = () => { if (!checked) assertInPlace(); checked = true; };

  const table = {
    sheet, cols, cells,
    has: (id) => index[id] !== undefined && !removed[id],
    get: (id) => toRecord(cells[index[id]]),
    need(id) { if (!table.has(id)) throw new ApiError('not-found'); return table.get(id); },
    all: () => cells.filter((row, i) => index[row[cols.id]] === i && !removed[row[cols.id]]).map(toRecord),

    /** Rows that were typed, pasted, duplicated or changed outside this script. */
    broken() {
      const seen = {};
      const found = [];
      cells.forEach((row, i) => {
        if (isBlankRow_(row, cols)) return;
        const id = String(row[cols.id] || '');
        const newId = !ID_PATTERN.test(id) || !!seen[id];
        seen[id] = true;
        const record = toRecord(row);
        if (newId || !record.created_at || !row[cols.updated_at] || row[cols.checksum] !== checksum_(record)) found.push({ i, newId });
      });
      return found;
    },
    /** Gives those rows an id, a date and a new `updated_at`. Call inside the lock. */
    repair() {
      const found = table.broken();
      if (!found.length) return;
      beforeWrite();
      found.forEach(({ i, newId }) => {
        const row = cells[i];
        if (newId) row[cols.id] = Utilities.getUuid();
        if (!(row[cols.created_at] instanceof Date)) row[cols.created_at] = wholeSeconds_(new Date(toRecord(row).created_at || Date.now()));
        const totals = totals_(fields, toRecord(row), true);
        Object.keys(totals).forEach((k) => { row[cols[k]] = totals[k]; });
        row[cols.updated_at] = stamp_(row[cols.updated_at]);
        row[cols.checksum] = checksum_(toRecord(row));
        index[row[cols.id]] = i;
      });
      for (let a = 0; a < found.length;) { // neighbours are written together: people paste many rows at once
        let n = 1;
        while (a + n < found.length && found[a + n].i === found[a].i + n) n++;
        const block = cells.slice(found[a].i, found[a].i + n);
        ['id', 'created_at', 'updated_at', 'checksum'].concat(fields.filter((f) => f.totalField).map((f) => f.totalField)).forEach((k) => {
          const range = sheet.getRange(found[a].i + 2, cols[k] + 1, n, 1);
          range.setNumberFormat(numberFormat_(byKey[k])).setValues(block.map((row) => [row[cols[k]]]));
        });
        a += n;
      }
    },
    label: (key, value) => labelOf_(byKey[key], value),

    /** Throws `invalid` if any value doesn't fit its column. */
    check(values) { known(values).forEach((k) => toCell_(byKey[k], values[k])); },

    sameValues(id, values) {
      const row = cells[index[id]];
      return known(values).every((k) => JSON.stringify(fromCell_(byKey[k], toCell_(byKey[k], values[k]))) === JSON.stringify(fromCell_(byKey[k], row[cols[k]])));
    },

    write(id, given) {
      const values = Object.assign({}, given, totals_(fields, given));
      const keys = known(values);
      const next = keys.map((k) => toCell_(byKey[k], values[k])); // checks everything before the first write
      const i = index[id];
      const row = cells[i];
      beforeWrite();
      const set = (key, value) => { row[cols[key]] = value; sheet.getRange(i + 2, cols[key] + 1).setValue(value); };
      keys.forEach((k, n) => {
        if (JSON.stringify(fromCell_(byKey[k], next[n])) !== JSON.stringify(fromCell_(byKey[k], row[cols[k]]))) set(k, next[n]);
      });
      set('updated_at', stamp_(row[cols.updated_at]));
      if (cols.checksum !== undefined) set('checksum', checksum_(toRecord(row)));
      return toRecord(row);
    },

    /** Builds a full sheet row for a new record, without writing it. */
    prepare(id, given, options) {
      const values = Object.assign({}, given, totals_(fields, given));
      const lenient = options && options.lenient;
      const row = new Array(header.width).fill('');
      const problems = (options && options.problems) || [];
      fields.forEach((f) => {
        const value = isEmpty_(values[f.key]) && f.default !== undefined ? f.default : values[f.key];
        try {
          row[cols[f.key]] = toCell_(f, value);
        } catch (err) {
          if (!(err instanceof ApiError) || !lenient) throw err;
          if (!isEmpty_(value)) problems.push(f.label + ': ' + clip_(value, 2000));
          row[cols[f.key]] = f.default !== undefined ? toCell_(f, f.default) : '';
        }
      });
      const created = values.created_at ? new Date(values.created_at) : new Date();
      row[cols.id] = id;
      row[cols.created_at] = wholeSeconds_(isNaN(created) ? new Date() : created);
      row[cols.updated_at] = stamp_();
      if (cols.checksum !== undefined) row[cols.checksum] = checksum_(toRecord(row));
      return row;
    },

    append(rows) {
      if (!rows.length) return;
      beforeWrite();
      const start = cells.length + 2;
      const extra = start + rows.length - 1 - sheet.getMaxRows();
      if (extra > 0) sheet.insertRowsAfter(sheet.getMaxRows(), extra + 200);
      fields.forEach((f) => { // before the values, so a phone keeps its leading zero
        const format = numberFormat_(f);
        if (format) sheet.getRange(start, cols[f.key] + 1, rows.length, 1).setNumberFormat(format);
      });
      assertInPlace(); // at the last moment, every time: a site's older form adds rows without the lock, and its lead must not be written over
      sheet.getRange(start, 1, rows.length, header.width).setValues(rows);
      rows.forEach((row) => { index[row[cols.id]] = cells.length; delete removed[row[cols.id]]; cells.push(row); });
    },

    insert(id, values, options) {
      table.append([table.prepare(id, values, options)]);
      return table.get(id);
    },

    markRemoved(id) { removed[id] = true; },

    /** Bottom to top, so the row numbers above stay right. */
    removeMarkedRows() {
      if (Object.keys(removed).length) assertInPlace(); // again, whatever was checked before: a wrong row must never go
      const rows = Object.keys(removed).map((id) => index[id] + 2).sort((a, b) => b - a);
      for (let i = 0; i < rows.length;) {
        let n = 1;
        while (i + n < rows.length && rows[i + n] === rows[i] - n) n++;
        // Google Sheets refuses to delete every row under the frozen header, so keep a spare one.
        if (sheet.getMaxRows() - n < 2) sheet.insertRowAfter(sheet.getMaxRows());
        sheet.deleteRows(rows[i + n - 1], n);
        i += n;
      }
    },
  };
  return table;
}

/**
 * The total quantity of every order in `values`: "ברנדי × 24, ארק × 1" -> 25. The dashboard counts the same way (src/data/order.ts).
 * `strict`, for what people typed by hand: only when every part of the text has a readable quantity, or else their own total stays.
 */
function totals_(fields, values, strict) {
  const totals = {};
  fields.forEach((f) => {
    if (f.type !== 'order' || !f.totalField || values[f.key] === undefined) return;
    const parts = plain_(values[f.key]).replace(/[\u200e\u200f\u202a-\u202e]/g, '').split(/[,\n]/).map((p) => p.trim()).filter(Boolean);
    const counts = parts.map((p) => /\S\s*[×xX*]\s*(\d{1,4})$/.exec(p)).filter(Boolean).map((m) => Number(m[1]));
    if (parts.length && (!counts.length || (strict && counts.length < parts.length))) return;
    totals[f.totalField] = counts.length ? counts.reduce((sum, n) => sum + n, 0) : '';
  });
  return totals;
}

/** Header notes give the permanent key of each column; the text is only for people. */
function readHeader_(sheet) {
  const width = sheet.getLastColumn();
  const cols = {};
  if (width < 1) return { width: 0, cols };
  const notes = sheet.getRange(1, 1, 1, width).getNotes()[0];
  notes.forEach((note, i) => {
    const m = /key:([a-z0-9_]+)/.exec(note || '');
    if (m && cols[m[1]] === undefined) cols[m[1]] = i;
  });
  return { width, cols };
}

/** Nothing in the columns that people see, apart from the date. */
function isBlankRow_(row, cols) {
  const own = ['created_at'].concat(HIDDEN_KEYS).map((k) => cols[k]);
  return row.every((cell, i) => own.indexOf(i) >= 0 || cell === '' || cell === null);
}

/**
 * A short fingerprint of a record. It must be the same for a value we just wrote and for that value read back from the
 * sheet, so it ignores what Sheets may change by itself: outer spaces, line endings, tiny rounding. Empty fields are left
 * out, so adding a column to the config doesn't mark every row as changed.
 */
function checksum_(record) {
  const parts = Object.keys(record).sort().filter((k) => k !== 'id' && k !== 'updated_at').map((k) => {
    const v = record[k];
    if (isEmpty_(v) || v === false) return '';
    if (k === 'created_at') return k + '=' + Math.round(new Date(v).getTime() / 1000);
    if (typeof v === 'number') return k + '=' + Number(v.toPrecision(12));
    return k + '=' + (typeof v === 'string' ? v.replace(/\r/g, '').trim() : JSON.stringify(v));
  }).filter(Boolean).join('|');
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < parts.length; i++) {
    const c = parts.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  return 'c' + (a >>> 0).toString(36) + (b >>> 0).toString(36); // starts with a letter, so Sheets never reads it as a number
}
/** Sheets keeps times with tiny rounding errors; whole seconds come back as they were. */
function wholeSeconds_(date) { return new Date(Math.floor(date.getTime() / 1000) * 1000); }

let lastStamp_ = 0;
/** ISO time with milliseconds that always moves forward, also against the row's previous value. */
function stamp_(previous) {
  const before = previous ? new Date(previous).getTime() || 0 : 0;
  lastStamp_ = Math.max(Date.now(), lastStamp_ + 1, before + 1);
  return new Date(lastStamp_).toISOString();
}

// ============================================================ Cells

// Calls to Google's services are slow, and a list has thousands of dates. So each request asks once for the time zone and once for every date.
let sheetZone_ = '';
const zone_ = () => (sheetZone_ = sheetZone_ || SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone());
const dayTexts_ = {};
function dayText_(date, format) {
  const key = format + date.getTime();
  return (dayTexts_[key] = dayTexts_[key] || Utilities.formatDate(date, zone_(), format));
}

/** Value from the dashboard -> sheet cell. Throws `invalid` when it doesn't fit. */
function toCell_(field, value) {
  const bad = () => new ApiError('invalid', { field: field.key, message: field.label });
  if (isEmpty_(value)) {
    if (field.required) throw bad();
    return '';
  }
  switch (field.type) {
    case 'system':
      return clip_(value, 100);
    case 'phone': {
      const phone = clip_(value, 40);
      if (!/^[\d+\-() ]+$/.test(phone)) throw bad();
      return phone;
    }
    case 'number':
    case 'currency': {
      const number = typeof value === 'number' ? value : Number(String(value).replace(/[,₪\s]/g, ''));
      if (!isFinite(number)) throw bad();
      return number;
    }
    case 'date': {
      const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(value));
      if (!m) throw bad();
      const date = Utilities.parseDate(m[0], zone_(), 'yyyy-MM-dd');
      if (Utilities.formatDate(date, zone_(), 'yyyy-MM-dd') !== m[0]) throw bad(); // 31 February
      return date;
    }
    case 'datetime': {
      const date = new Date(value);
      if (isNaN(date)) throw bad();
      return wholeSeconds_(date);
    }
    case 'checkbox':
      return value === true || value === 'true' || value === 'כן' ? 'כן' : '';
    case 'select': {
      const option = field.options.find((o) => o[0] === value || o[1] === value);
      if (!option) throw bad();
      return option[1];
    }
    case 'multiselect': {
      const tags = (Array.isArray(value) ? value : String(value).split(',')).map((t) => clip_(t, 60).replace(/,/g, ' ')).filter(Boolean);
      return asText_(tags.filter((t, i) => tags.indexOf(t) === i).join(', '));
    }
    default: {
      const text = String(value).trim();
      if (text.length > (field.max || MAX_TEXT)) throw bad();
      return asText_(text);
    }
  }
}

/** The leading ' makes Sheets keep the text as it is: never a formula, a date or a number. Sheets doesn't show it. */
function asText_(text) { return text ? "'" + text : ''; }

/** Sheet cell -> value for the dashboard. Also copes with what people type by hand. */
function fromCell_(field, cell) {
  if (field.type === 'checkbox') return cell === true || cell === 'כן';
  if (field.type === 'multiselect') return plain_(cell).split(',').map((t) => t.trim()).filter(Boolean);
  if (cell === '' || cell === null || cell === undefined) return field.type === 'number' || field.type === 'currency' ? null : '';
  switch (field.type) {
    case 'number':
    case 'currency': {
      if (typeof cell === 'number') return cell;
      const number = Number(plain_(cell).replace(/[,₪\s]/g, ''));
      return isFinite(number) ? number : null;
    }
    case 'date': {
      if (cell instanceof Date) return dayText_(cell, 'yyyy-MM-dd');
      const m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(plain_(cell));
      return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : plain_(cell);
    }
    case 'datetime': {
      const date = cell instanceof Date ? cell : readMoment_(plain_(cell));
      return isNaN(date) ? '' : date.toISOString();
    }
    case 'phone': // typed by hand as a number, so Sheets dropped the leading zero
      return typeof cell === 'number' && /^\d{8,9}$/.test(String(cell)) ? '0' + cell : plain_(cell);
    case 'select': {
      const text = plain_(cell).trim();
      const option = field.options.find((o) => o[1] === text || o[0] === text);
      return option ? option[0] : text;
    }
    case 'system':
      return cell instanceof Date ? cell.toISOString() : plain_(cell);
    default:
      return cell instanceof Date ? dayText_(cell, 'dd/MM/yyyy') : plain_(cell);
  }
}

/** A time that Sheets kept as text: ISO, or "25/12/2026 11:51", which is day first here whatever the sheet's locale is. */
function readMoment_(text) {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:,?\s+(\d{1,2}):(\d\d)(?::(\d\d))?)?$/.exec(text.trim());
  if (!m) return new Date(text);
  const two = (n) => String(n || 0).padStart(2, '0');
  const minute = Utilities.parseDate(two(m[1]) + '/' + two(m[2]) + '/' + m[3] + ' ' + two(m[4]) + ':' + two(m[5]), zone_(), 'dd/MM/yyyy HH:mm');
  return new Date(minute.getTime() + Number(m[6] || 0) * 1000);
}

function plain_(cell) { return String(cell === null || cell === undefined ? '' : cell).replace(/^'/, ''); }

function numberFormat_(field) {
  switch (field.type) {
    case 'phone':
    case 'system': return '@';
    case 'date': return 'dd/MM/yyyy';
    case 'datetime': return 'dd/MM/yyyy HH:mm';
    // Not '#,##0.##', which shows a whole number with a loose dot: "250."
    case 'number': return 'General';
    case 'currency': return '#,##0.00 "₪"';
    default: return '';
  }
}

function labelOf_(field, value) {
  if (Array.isArray(value)) return value.join(', ');
  const option = field && field.type === 'select' && field.options.find((o) => o[0] === value);
  return option ? option[1] : String(value === null || value === undefined ? '' : value);
}

// ============================================================ Schema

function schema_(entity) {
  if (INTERNAL[entity]) return INTERNAL[entity];
  const text = PropertiesService.getScriptProperties().getProperty('SCHEMA_' + entity);
  if (!text) throw new ApiError('schema-missing');
  return JSON.parse(text);
}

/** What this dashboard has. Not every business keeps customers. */
function entities_() {
  return PropertiesService.getScriptProperties().getProperty('SCHEMA_customers') ? ['leads', 'customers'] : ['leads'];
}

function allFields_(entity, schema) {
  return SYSTEM_FIELDS.concat(schema.fields, HIDDEN_FIELDS[entity] || []);
}

/**
 * Brings the sheet in line with dashboard.config.ts: creates tabs and columns, renames headers and option labels.
 * It never deletes a column or its data. An existing tab with matching header names is adopted as it is.
 */
function syncSchema_(request) {
  const props = PropertiesService.getScriptProperties();
  const incoming = request.schema;
  if (!incoming || !incoming.hash || !incoming.entities) throw new ApiError('invalid', { message: 'schema' });
  const wanted = ['leads', 'customers'].filter((entity) => entity === 'leads' || incoming.entities[entity]); // customers are optional
  wanted.forEach((entity) => {
    const schema = incoming.entities[entity];
    if (!schema || !schema.tab || !Array.isArray(schema.fields)) throw new ApiError('invalid', { message: entity });
    if (Utilities.newBlob(JSON.stringify(schema)).getBytes().length > 9000) throw new ApiError('invalid', { message: entity + ': too many fields' }); // limit of one property
  });

  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  wanted.forEach((entity) => {
    const text = props.getProperty('SCHEMA_' + entity);
    prepareTab_(spreadsheet, entity, incoming.entities[entity], text ? JSON.parse(text) : null);
    props.setProperty('SCHEMA_' + entity, JSON.stringify(incoming.entities[entity]));
  });
  if (wanted.length < 2) props.deleteProperty('SCHEMA_customers'); // a tab that exists stays in the sheet, untouched
  Object.keys(INTERNAL).forEach((entity) => prepareTab_(spreadsheet, entity, INTERNAL[entity], null).hideSheet());
  props.setProperty('SYSTEM_VERSION', SYSTEM_VERSION);
  props.setProperty('SCHEMA_HASH', incoming.hash); // last: if anything above failed, the next request does it again
  return { schemaHash: incoming.hash };
}

/** After a newer version of this file is installed: adds its system columns to a sheet that is already in use. */
function upgrade_() {
  const props = PropertiesService.getScriptProperties();
  const outdated = () => props.getProperty('SCHEMA_HASH') && props.getProperty('SYSTEM_VERSION') !== SYSTEM_VERSION;
  if (!outdated()) return;
  withLock_(() => {
    if (!outdated()) return;
    entities_().forEach((entity) => prepareTab_(SpreadsheetApp.getActiveSpreadsheet(), entity, schema_(entity), schema_(entity)));
    props.setProperty('SYSTEM_VERSION', SYSTEM_VERSION);
  });
}

function prepareTab_(spreadsheet, entity, schema, previous) {
  let sheet = spreadsheet.getSheetByName(schema.tab);
  if (!sheet && previous) {
    sheet = spreadsheet.getSheetByName(previous.tab);
    if (sheet) sheet.setName(schema.tab);
  }
  if (!sheet) sheet = spreadsheet.insertSheet(schema.tab);
  sheet.setRightToLeft(true);
  sheet.setFrozenRows(1);

  const header = readHeader_(sheet);
  const labels = header.width ? sheet.getRange(1, 1, 1, header.width).getValues()[0].map((x) => String(x).trim()) : [];
  const taken = {};
  Object.keys(header.cols).forEach((k) => { taken[header.cols[k]] = true; });
  let width = header.width;

  allFields_(entity, schema).forEach((field) => {
    const old = previous && previous.fields.find((f) => f.key === field.key);
    let col = header.cols[field.key];
    if (col === undefined) { // adopt a column with the same name, or add one at the end
      col = labels.findIndex((label, i) => label === field.label && !taken[i]);
      if (col < 0) {
        col = width++;
        if (width > sheet.getMaxColumns()) sheet.insertColumnAfter(sheet.getMaxColumns());
        sheet.getRange(1, col + 1).setValue(field.label);
      }
      taken[col] = true;
      sheet.getRange(1, col + 1).setNote(NOTE_PREFIX + field.key).setFontWeight('bold');
    } else if (old && old.label !== field.label) {
      sheet.getRange(1, col + 1).setValue(field.label);
    }

    const body = sheet.getRange(2, col + 1, Math.max(1, sheet.getMaxRows() - 1), 1);
    const format = numberFormat_(field);
    if (format) body.setNumberFormat(format);
    if (field.type === 'select') {
      body.clearDataValidations();
      if (old && old.type === 'select') renameOptions_(body, old.options, field.options);
      body.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(field.options.map((o) => o[1]), true).setAllowInvalid(true).build());
    } else if (old && old.type === 'select') {
      body.clearDataValidations();
    }
    if (HIDDEN_KEYS.indexOf(field.key) >= 0) sheet.hideColumns(col + 1);
  });
  return sheet;
}

/** An option's label changed in the config: update the cells that hold the old one. */
function renameOptions_(range, before, after) {
  const names = {};
  before.forEach((o) => { const now = after.find((x) => x[0] === o[0]); if (now && now[1] !== o[1]) names[o[1]] = now[1]; });
  if (!Object.keys(names).length) return;
  range.setValues(range.getValues().map((r) => [Object.prototype.hasOwnProperty.call(names, r[0]) ? names[r[0]] : r[0]]));
}

// ============================================================ Weekly tasks, for dashboards that show them. The tab is made on the first request

const TASKS = {
  tab: 'משימות שבועיות',
  head: ['נכתב בתאריך', 'נכתב ביום', 'נכתב בשעה', 'לקוח', 'משימה', 'לביצוע ביום', 'מזהה (לא לגעת)'],
  all: 'הכל',
};
const WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

/** `customer` is "הכל", or names with commas between them. `due` is yyyy-MM-dd, or empty. */
function tasks_(request) {
  const sheet = tasksTab_();
  const width = TASKS.head.length;
  const count = Math.max(0, sheet.getLastRow() - 1);
  const rows = count ? sheet.getRange(2, 1, count, width).getDisplayValues() : [];
  const write = (i) => {
    if (i + 2 > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
    sheet.getRange(i + 2, 1, 1, width).setNumberFormat('@').setValues([rows[i]]);
  };

  // Rows that people typed or copied in the sheet get what they lack.
  const ids = {};
  rows.forEach((row, i) => {
    if (!row[3].trim() && !row[4].trim() && !row[6]) return;
    const before = row.join('\n');
    if (!ID_PATTERN.test(row[6]) || ids[row[6]]) row[6] = Utilities.getUuid();
    ids[row[6]] = true;
    if (!row[3].trim()) row[3] = TASKS.all;
    stampTask_(row, taskWritten_(row) || new Date());
    row[5] = dueText_(taskDue_(row[5], row)) || row[5];
    if (row.join('\n') !== before) write(i);
  });

  (Array.isArray(request.ops) ? request.ops.slice(0, MAX_OPS) : []).forEach((op) => {
    if (!op || !ID_PATTERN.test(String(op.id || ''))) return;
    let i = rows.findIndex((row) => row[6] === op.id);
    if (op.type === 'remove') {
      if (i >= 0) { sheet.deleteRows(i + 2, 1); rows.splice(i, 1); }
      return;
    }
    if (i < 0) {
      if (op.type !== 'add') return; // deleted meanwhile, on another device or in the sheet
      const created = new Date(op.created_at);
      const row = ['', '', '', '', '', '', op.id];
      stampTask_(row, isNaN(created.getTime()) ? new Date() : created);
      i = rows.push(row) - 1;
    }
    rows[i][3] = clip_(op.customer, 2000) || TASKS.all;
    rows[i][4] = clip_(op.text, 5000);
    rows[i][5] = dueText_(taskDue_(op.due, rows[i]));
    write(i);
  });

  return {
    tasks: rows.filter((row) => row[6]).map((row) => {
      const due = taskDue_(row[5], row);
      return { id: row[6], created_at: taskWritten_(row).toISOString(), customer: row[3], text: row[4], due: due ? Utilities.formatDate(due, zone_(), 'yyyy-MM-dd') : '' };
    }),
  };
}

function tasksTab_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const existing = spreadsheet.getSheetByName(TASKS.tab);
  if (existing) return existing;
  const width = TASKS.head.length;
  const sheet = spreadsheet.insertSheet(TASKS.tab, spreadsheet.getSheets().length);
  sheet.setRightToLeft(true);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, sheet.getMaxRows(), width).setNumberFormat('@'); // text, so nothing typed becomes a formula or another date
  sheet.getRange(1, 1, 1, width).setValues([TASKS.head]).setFontWeight('bold');
  sheet.hideColumns(width);
  return sheet;
}

function weekday_(date) {
  const [y, m, d] = Utilities.formatDate(date, zone_(), 'yyyy-MM-dd').split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
function stampTask_(row, date) {
  row[0] = Utilities.formatDate(date, zone_(), 'dd/MM/yyyy');
  row[1] = WEEKDAYS[weekday_(date)];
  row[2] = Utilities.formatDate(date, zone_(), 'HH:mm');
}
/** When a row was written: "5/1/2027" and "9:30", also typed by hand. null when there is no date. */
function taskWritten_(row) {
  const time = /^\d{1,2}:\d\d/.exec(row[2].trim());
  const date = readMoment_(row[0].trim() + ' ' + (time ? time[0] : '12:00'));
  return isNaN(date.getTime()) ? null : date;
}
/** The day to do it, at noon: yyyy-MM-dd from the dashboard; in the sheet a date, or a weekday, which means the first one from when it was written. */
function taskDue_(value, row) {
  const text = plain_(value).trim();
  const iso = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text);
  const typed = iso ? [text, iso[3], iso[2], iso[1]] : /(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(text);
  if (typed) return readMoment_(typed[1] + '/' + typed[2] + '/' + typed[3] + ' 12:00');
  const day = WEEKDAYS.indexOf(text.replace(/^יום\s+/, ''));
  if (day < 0) return null;
  const start = readMoment_(row[0].trim() + ' 12:00');
  return new Date(start.getTime() + ((day - weekday_(start) + 7) % 7) * 864e5);
}
function dueText_(date) { return date ? WEEKDAYS[weekday_(date)] + ' ' + Utilities.formatDate(date, zone_(), 'dd/MM/yyyy') : ''; }

// ============================================================ Phone notifications: one subscription per device

function pushKey_(endpoint) {
  return 'push:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(endpoint))).slice(0, 32);
}
function pushSubscribe_(request) {
  const s = request.subscription || {};
  if (!/^https:\/\//.test(String(s.endpoint || '')) || !s.keys || !s.keys.p256dh || !s.keys.auth) throw new ApiError('invalid', { message: 'subscription' });
  PropertiesService.getScriptProperties().setProperty(pushKey_(s.endpoint), JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }));
  return {};
}
function pushUnsubscribe_(request) {
  PropertiesService.getScriptProperties().deleteProperty(pushKey_(request.endpoint || ''));
  return {};
}
function pushList_() {
  const all = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(all).filter((k) => k.indexOf('push:') === 0).map((k) => JSON.parse(all[k]));
}

// ============================================================ Small helpers

/** An expected refusal, returned to the caller as { ok: false, error: code, ...details }. */
class ApiError extends Error {
  constructor(code, details) { super(code); this.code = code; this.details = details || {}; }
}
function entity_(name) {
  if (name !== 'leads' && name !== 'customers') throw new ApiError('invalid', { message: 'entity' });
  return name;
}
const ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
function id_(id) {
  if (!ID_PATTERN.test(String(id || ''))) throw new ApiError('invalid', { message: 'id' });
  return String(id);
}
function isEmpty_(value) { return value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length); }
function clip_(value, max) { return String(value === undefined || value === null ? '' : value).trim().slice(0, max); }
function escape_(value) { return String(value).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'); }
function reply_(body) { return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON); }

return { ACTIONS, handle_, reply_, withLock_, readHeader_ };
})();

/**
 * Batkol: lets the new CRM share the sheet with the site's contact form, from the same script project.
 *
 * The project holds three parts: the existing Code.gs, the shared CRM code wrapped as `CRM`, and this bridge
 * (`node clients/batkol/apps-script/build.mjs` joins the last two into one file, Crm.gs).
 * The existing doPost gets one more first line, `const crm = crmRoute_(e); if (crm) return crm;`, and adds the form's row under the lock.
 * All of them use the token at the top of Code.gs and the same script lock, so they never write at the same time.
 *
 * What the bridge keeps equal:
 *   - The date. Column A is the text "dd/MM/yyyy HH:mm", written by the form. The CRM needs a real date, so it has its own
 *     column, and each side is filled from the other.
 *   - Phones. Both keep a phone's subscription in the same way, so the site's form notifies the CRM's phones.
 */
const CRM_BRIDGE = { zone: 'Asia/Jerusalem', format: 'dd/MM/yyyy HH:mm' };

/** The answer to a CRM request, or null when the request belongs to the existing dashboard or the website's form. */
function crmRoute_(e) {
  let request;
  try { request = JSON.parse(e.postData.contents); } catch (err) { return null; }
  if (!request || !Object.prototype.hasOwnProperty.call(CRM.ACTIONS, request.action)) return null;
  if (!TOKEN || request.token !== TOKEN) return null; // the existing doPost refuses it
  if (request.action === 'syncSchema') CRM.withLock_(crmPrepare_);
  else crmDates_();
  const reply = CRM.reply_(CRM.handle_(request));
  if (CRM.ACTIONS[request.action].lock) crmDates_();
  return reply;
}

function crmSheet_() { return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]; }

function crmPrepare_() {
  const sheet = crmSheet_();
  // As plain text. Otherwise a sheet with United States settings reads 05/01 as the 1st of May.
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, 1).setNumberFormat('@');
}

function crmDates_() {
  if (crmDateGaps_().length) CRM.withLock_(() => {
    const sheet = crmSheet_();
    const gaps = crmDateGaps_(); // read again inside the lock
    for (let i = 0; i < gaps.length;) { // neighbours are written together: the first time it is every row of the sheet
      let n = 1;
      while (i + n < gaps.length && gaps[i + n].col === gaps[i].col && gaps[i + n].row === gaps[i].row + n) n++;
      sheet.getRange(gaps[i].row, gaps[i].col, n, 1).setValues(gaps.slice(i, i + n).map((gap) => [gap.value]));
      i += n;
    }
  });
}

/** Cells to fill: the CRM's date for rows that came from elsewhere, and column A for rows from the CRM. */
function crmDateGaps_() {
  const sheet = crmSheet_();
  const rows = sheet.getLastRow() - 1;
  const created = CRM.readHeader_(sheet).cols.created_at;
  if (rows < 1 || created === undefined) return [];
  // Runs on every request, so it reads two columns, and a whole row only when its date is missing.
  const shown = sheet.getRange(2, 1, rows, 1).getDisplayValues();
  const gaps = [];
  sheet.getRange(2, created + 1, rows, 1).getValues().forEach(([date], i) => {
    const text = shown[i][0];
    if (!date && /^\d\d\/\d\d\/\d{4} \d\d:\d\d$/.test(text)) {
      gaps.push({ row: i + 2, col: created + 1, value: Utilities.parseDate(text, CRM_BRIDGE.zone, CRM_BRIDGE.format) });
    } else if (!text && date instanceof Date && sheet.getRange(i + 2, 1, 1, HEAD.length).getDisplayValues()[0].some((cell) => cell !== '')) {
      gaps.push({ row: i + 2, col: 1, value: Utilities.formatDate(date, CRM_BRIDGE.zone, CRM_BRIDGE.format) });
    }
  });
  return gaps;
}
