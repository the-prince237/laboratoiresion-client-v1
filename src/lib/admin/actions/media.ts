'use server';

import { requireAdminForAction } from '@/lib/auth/guard';
import {
  deleteMedia,
  listMedia,
  uploadMedia,
  type MediaFile,
  type MediaKind,
} from '@/lib/media/gridfs';
import { actionFailed, actionOk, runAction, type ActionResult } from '@/lib/admin/result';

export type MediaListResult =
  | { ok: true; files: MediaFile[] }
  | { ok: false; message: string };

export async function listMediaAction(options: {
  kind?: MediaKind;
  search?: string;
}): Promise<MediaListResult> {
  try {
    await requireAdminForAction();
    const files = await listMedia({ kind: options.kind, search: options.search });
    return { ok: true, files };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Lecture des médias impossible.',
    };
  }
}

export type MediaUploadResult =
  | { ok: true; file: MediaFile; message: string }
  | { ok: false; message: string };

export async function uploadMediaAction(formData: FormData): Promise<MediaUploadResult> {
  try {
    const user = await requireAdminForAction();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return { ok: false, message: 'Aucun fichier reçu.' };
    }

    const uploaded = await uploadMedia(file, { uploadedBy: user.email });
    return { ok: true, file: uploaded, message: `« ${uploaded.filename} » téléversé.` };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Téléversement impossible.',
    };
  }
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();
    if (!id) return actionFailed('Identifiant manquant.');
    await deleteMedia(id);
    return actionOk('Fichier supprimé.');
  });
}
