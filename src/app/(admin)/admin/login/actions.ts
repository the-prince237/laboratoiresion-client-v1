'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import {
  MissingSessionSecretError,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  signSessionToken,
} from '@/lib/auth/session';
import { verifyPassword } from '@/lib/auth/password';
import { findUserByEmail, markLogin, normalizeEmail } from '@/lib/auth/users';

export type LoginState = { ok: boolean; message: string };

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Adresse e-mail obligatoire'),
  password: z.string().min(1, 'Mot de passe obligatoire'),
});

/* Limitation simple des tentatives, en mémoire du processus. */
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; firstAt: number }>();

function tooManyAttempts(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > ATTEMPT_WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string): void {
  const entry = attempts.get(key);
  if (!entry || Date.now() - entry.firstAt > ATTEMPT_WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: Date.now() });
    return;
  }
  entry.count += 1;
}

export async function loginAction(
  _previous: LoginState | undefined,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Données invalides.' };
  }

  const email = normalizeEmail(parsed.data.email);

  if (tooManyAttempts(email)) {
    return {
      ok: false,
      message: 'Trop de tentatives. Patientez quelques minutes avant de réessayer.',
    };
  }

  try {
    const user = await findUserByEmail(email);

    // Message volontairement identique dans tous les cas d'échec, pour ne pas
    // révéler quelles adresses correspondent à un compte existant.
    const invalid = { ok: false as const, message: 'Identifiants incorrects.' };

    if (!user || !user.isActive) {
      recordFailure(email);
      return invalid;
    }

    if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
      recordFailure(email);
      return invalid;
    }

    const token = await signSessionToken({
      userId: user._id!.toHexString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });

    attempts.delete(email);
    await markLogin(user._id!);

    return { ok: true, message: 'Connexion réussie.' };
  } catch (error) {
    if (error instanceof MissingSessionSecretError) {
      return { ok: false, message: error.message };
    }
    console.error('[admin] échec de connexion :', error);
    return {
      ok: false,
      message:
        error instanceof Error
          ? `Connexion impossible : ${error.message}`
          : 'Connexion impossible.',
    };
  }
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
