import { after } from 'next/server';
// The leads dashboard's server. The handler is made by v2/clients/batkol/publish.sh in mydashboard-template. This route runs it inside Next.js.
import { onRequest } from '../../../../functions/api/crm.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 120; // preparing a new sheet and reading it can take a while

const handler = (request: Request) =>
  onRequest({ request, env: process.env, waitUntil: (task: Promise<unknown>) => after(() => task) });

export { handler as GET, handler as POST };
