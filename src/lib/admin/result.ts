import { revalidatePath, revalidateTag } from 'next/cache';
import type { CacheTag } from '@/lib/content/tags';

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export function actionOk(message: string): ActionResult {
  return { ok: true, message };
}

export function actionFailed(
  message: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult {
  return { ok: false, message, fieldErrors };
}

/**
 * Enveloppe commune aux actions d'administration : convertit toute exception en
 * résultat affichable, pour qu'un échec de base ou de validation remonte dans
 * l'interface au lieu de casser la page.
 */
export async function runAction(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Une erreur inattendue s'est produite.";
    console.error('[admin] action en échec :', error);
    return actionFailed(message);
  }
}

/** Purge le cache de lecture du site public et rafraîchit l'écran d'administration. */
export function revalidateContent(tag: CacheTag, adminPath?: string): void {
  revalidateTag(tag);
  if (adminPath) revalidatePath(adminPath);
}
