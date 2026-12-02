import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, verifySessionToken, type SessionPayload } from './session';
import { findUserById } from './users';

/**
 * Lit la session depuis le cookie et confirme, auprès de la base, que le compte
 * existe toujours et reste actif. Le middleware ne peut vérifier que la
 * signature du jeton (runtime Edge, sans accès à MongoDB) : ce contrôle-ci
 * ferme la fenêtre entre la désactivation d'un compte et l'expiration du jeton.
 */
export async function getCurrentUser(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session) return null;

  try {
    const user = await findUserById(session.userId);
    if (!user || !user.isActive) return null;
    return { userId: session.userId, email: user.email, name: user.name, role: user.role };
  } catch {
    // Base injoignable : on refuse plutôt que d'accorder l'accès.
    return null;
  }
}

/** À appeler au début de chaque page et action d'administration. */
export async function requireAdmin(): Promise<SessionPayload> {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  return user;
}

/** Variante pour les actions serveur : lève une erreur au lieu de rediriger. */
export async function requireAdminForAction(): Promise<SessionPayload> {
  const user = await getCurrentUser();
  if (!user) throw new Error('Session expirée. Reconnectez-vous.');
  return user;
}

/** Les comptes `editor` gèrent le contenu ; seuls les `admin` gèrent les comptes. */
export async function requireFullAdmin(): Promise<SessionPayload> {
  const user = await requireAdminForAction();
  if (user.role !== 'admin') {
    throw new Error("Cette action est réservée aux comptes administrateur.");
  }
  return user;
}
