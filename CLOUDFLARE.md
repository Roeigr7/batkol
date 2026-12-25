# Cloudflare hosting

Cloudflare project: batkol (account Roeigr7@gmail.com, Git-connected to this repo).

Worker (OpenNext). Build: npx opennextjs-cloudflare build. Deploy: npx opennextjs-cloudflare deploy. Preview: npx opennextjs-cloudflare upload.

# Leads dashboard

`/dashboard/` is the shared CRM. `public/dashboard`, `functions/api/crm.js` and `apps-script/Crm.gs` are made by `v2/clients/batkol/publish.sh` in
mydashboard-template: change the sources there. Settings on the host: `DASHBOARD_PASSWORD`, `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_TOKEN`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`.
