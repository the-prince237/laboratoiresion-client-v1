'use server';

import { z } from 'zod';
import { requireAdminForAction, requireFullAdmin } from '@/lib/auth/guard';
import { describePasswordProblem } from '@/lib/auth/password';
import { createUser, deleteUser, findUserById, updateUser } from '@/lib/auth/users';
import { actionFailed, actionOk, runAction, type ActionResult } from '@/lib/admin/result';
import { adminRoleSchema } from '@/lib/admin/schemas';
import { revalidatePath } from 'next/cache';

const createSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide'),
  name: z.string().trim().min(1, 'Le nom est obligatoire'),
  password: z.string(),
  role: adminRoleSchema,
});

const updateSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Le nom est obligatoire'),
  role: adminRoleSchema,
  isActive: z.boolean(),
  password: z.string(),
});

export type CreateUserInput = z.input<typeof createSchema>;
export type UpdateUserInput = z.input<typeof updateSchema>;

export async function createAdminUser(input: CreateUserInput): Promise<ActionResult> {
  return runAction(async () => {
    await requireFullAdmin();

    const parsed = createSchema.safeParse(input);
    if (!parsed.success) {
      return actionFailed(parsed.error.issues[0]?.message ?? 'Données invalides.');
    }

    const problem = describePasswordProblem(parsed.data.password);
    if (problem) return actionFailed(problem);

    const user = await createUser(parsed.data);
    revalidatePath('/admin/users');
    return actionOk(`Compte créé pour ${user.email}.`);
  });
}

export async function updateAdminUser(input: UpdateUserInput): Promise<ActionResult> {
  return runAction(async () => {
    const current = await requireFullAdmin();

    const parsed = updateSchema.safeParse(input);
    if (!parsed.success) {
      return actionFailed(parsed.error.issues[0]?.message ?? 'Données invalides.');
    }
    const data = parsed.data;

    if (data.password) {
      const problem = describePasswordProblem(data.password);
      if (problem) return actionFailed(problem);
    }

    // Garde-fou : on ne se retire pas à soi-même ses droits ou son accès.
    if (data.id === current.userId) {
      if (!data.isActive) return actionFailed('Vous ne pouvez pas désactiver votre propre compte.');
      if (data.role !== 'admin') {
        return actionFailed('Vous ne pouvez pas retirer vos propres droits administrateur.');
      }
    }

    const target = await findUserById(data.id);
    if (!target) return actionFailed('Compte introuvable.');

    await updateUser(data.id, {
      name: data.name,
      role: data.role,
      isActive: data.isActive,
      password: data.password || undefined,
    });

    revalidatePath('/admin/users');
    return actionOk(
      data.password ? 'Compte et mot de passe mis à jour.' : 'Compte mis à jour.',
    );
  });
}

export async function deleteAdminUser(id: string): Promise<ActionResult> {
  return runAction(async () => {
    const current = await requireFullAdmin();

    if (id === current.userId) {
      return actionFailed('Vous ne pouvez pas supprimer votre propre compte.');
    }

    const target = await findUserById(id);
    if (!target) return actionFailed('Compte introuvable.');

    await deleteUser(id);
    revalidatePath('/admin/users');
    return actionOk(`Compte ${target.email} supprimé.`);
  });
}

/** Changement de son propre mot de passe, accessible aux comptes éditeur. */
export async function changeOwnPassword(password: string): Promise<ActionResult> {
  return runAction(async () => {
    const current = await requireAdminForAction();

    const problem = describePasswordProblem(password);
    if (problem) return actionFailed(problem);

    await updateUser(current.userId, { password });
    return actionOk('Mot de passe modifié.');
  });
}
