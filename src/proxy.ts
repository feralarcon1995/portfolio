import { NextResponse, type NextRequest } from 'next/server';
import { resolveLocaleRoute } from '@/lib/i18n/routing';

/**
 * Locale routing (Next 16 `proxy`, formerly middleware):
 * en stays unprefixed (rewritten to /en/...), /en/... redirects to the canonical URL, /es/... passes.
 */
export function proxy(request: NextRequest) {
  const route = resolveLocaleRoute(request.nextUrl.pathname);
  if (route.type === 'next') return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = route.pathname;
  return route.type === 'redirect' ? NextResponse.redirect(url, 308) : NextResponse.rewrite(url);
}

export const config = {
  // Skip api, Next internals and any path with a file extension (static files, sitemap.xml, robots.txt, images).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
