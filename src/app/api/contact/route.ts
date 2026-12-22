import { after } from 'next/server';
// The handler comes from the dashboard template (functions/). This route runs it inside Next.js,
// because a Worker built by OpenNext does not serve Cloudflare Pages Functions.
import { onRequest } from '../../../../functions/api/contact.js';

export const dynamic = 'force-dynamic';

const handler = (request: Request) =>
  onRequest({ request, env: process.env, waitUntil: (task: Promise<unknown>) => after(() => task) });

export { handler as GET, handler as POST };
