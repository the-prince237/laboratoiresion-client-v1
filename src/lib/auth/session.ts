import { jwtVerify, SignJWT } from 'jose';
import type { AdminRole } from '@/lib/db/types';

/**
 * Session d'administration : un JWT signé (HS256) rangé dans un cookie httpOnly.
 *
 * `jose` fonctionne aussi bien dans le middleware (runtime Edge) que côté Node,
 * ce qui permet de vérifier le jeton avant même d'atteindre une page.
 */

export const SESSION_COOKIE = 'sion_admin_session';

/** Durée de validité de la session, en secondes (7 jours). */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const MIN_SECRET_LENGTH = 32;

export type SessionPayload = {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
};

export class MissingSessionSecretError extends Error {
  constructor() {
    super(
      `ADMIN_SESSION_SECRET est absent ou trop court (${MIN_SECRET_LENGTH} caractères minimum). Voir .env.example.`,
    );
    this.name = 'MissingSessionSecretError';
  }
}

function getSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new MissingSessionSecretError();
  }
  return new TextEncoder().encode(secret);
}

export function isSessionSecretConfigured(): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(secret && secret.length >= MIN_SECRET_LENGTH);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

/** Vérifie la signature et l'expiration du jeton. Renvoie `null` si le jeton est invalide. */
export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
    const { userId, email, name, role } = payload as Record<string, unknown>;
    if (typeof userId !== 'string' || typeof email !== 'string') return null;
    return {
      userId,
      email,
      name: typeof name === 'string' ? name : email,
      role: role === 'admin' || role === 'editor' ? role : 'editor',
    };
  } catch {
    return null;
  }
}
