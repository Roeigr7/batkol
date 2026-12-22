// The handler comes from the dashboard template (functions/). This route runs it inside Next.js,
// because a Worker built by OpenNext does not serve Cloudflare Pages Functions.
import { onRequest } from '../../../../functions/api/dash.js';

export const dynamic = 'force-dynamic';

const handler = (request: Request) => onRequest({ request, env: process.env });

export { handler as GET, handler as POST };
