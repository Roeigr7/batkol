// The install page lives at /dashboard/install/ (a static file in public/dashboard); this only adds the missing slash.
export const dynamic = 'force-static';

export const GET = () => new Response(null, { status: 308, headers: { Location: '/dashboard/install/' } });
