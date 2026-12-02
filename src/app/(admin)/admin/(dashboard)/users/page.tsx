import { AlertTriangle } from 'lucide-react';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin';
import { requireAdmin } from '@/lib/auth/guard';
import { listUsers, type AdminUserView } from '@/lib/auth/users';
import { UsersManager } from './users-manager';

export const metadata = { title: 'Utilisateurs | Administration SION' };

export default async function UsersPage() {
  const current = await requireAdmin();

  // L'entrée du menu est déjà filtrée ; ce contrôle couvre l'accès direct par URL.
  if (current.role !== 'admin') notFound();

  let users: AdminUserView[] = [];
  let error: string | null = null;

  try {
    users = await listUsers();
  } catch (cause) {
    error = cause instanceof Error ? cause.message : 'Lecture des comptes impossible.';
  }

  return (
    <>
      <PageHeader
        title="Comptes d'administration"
        description="Les mots de passe sont stockés hachés (bcrypt) et ne peuvent pas être relus, seulement réinitialisés."
      />

      {error ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <UsersManager users={users} currentUserId={current.userId} />
      )}
    </>
  );
}
