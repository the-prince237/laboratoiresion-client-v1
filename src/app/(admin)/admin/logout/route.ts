import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth/session';

/** Déconnexion : supprime le cookie de session puis renvoie vers l'écran de connexion. */
export async function POST(request: Request) {
  (await cookies()).delete(SESSION_COOKIE);
  return NextResponse.redirect(new URL('/admin/login', request.url), { status: 303 });
}
