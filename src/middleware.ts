import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { SESSION_COOKIE, verifySessionToken } from './lib/auth/session';

/**
 * Deux régimes cohabitent :
 *  - `/admin/**` : espace d'administration, hors internationalisation, protégé
 *    par la session. Le jeton n'est vérifié ici que sur sa signature ; l'état du
 *    compte est revalidé côté page via `requireAdmin()` (MongoDB est hors de
 *    portée du runtime Edge).
 *  - tout le reste : détection de langue par next-intl, puis mémorisation via le
 *    cookie NEXT_LOCALE.
 */

const intlMiddleware = createMiddleware(routing);

const ADMIN_ROOT = '/admin';
const LOGIN_PATH = '/admin/login';

async function handleAdmin(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === LOGIN_PATH) {
    if (session) {
      return NextResponse.redirect(new URL(ADMIN_ROOT, request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    const target = `${pathname}${search}`;
    if (target !== ADMIN_ROOT) {
      loginUrl.searchParams.set('next', target);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === ADMIN_ROOT || pathname.startsWith(`${ADMIN_ROOT}/`)) {
    return handleAdmin(request);
  }

  return intlMiddleware(request);
}

export const config = {
  // Exclut l'API, les internes Next.js et tous les fichiers statiques (ex: /documents/*.pdf)
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
