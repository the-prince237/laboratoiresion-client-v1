'use server';

import { z } from 'zod';
import { getCollection } from '@/lib/db/collections';
import type { ServiceDoc } from '@/lib/db/types';
import { requireAdminForAction } from '@/lib/auth/guard';
import { CACHE_TAGS } from '@/lib/content/tags';
import {
  actionFailed,
  actionOk,
  revalidateContent,
  runAction,
  type ActionResult,
} from '@/lib/admin/result';
import { firstIssueMessage, serviceSchema } from '@/lib/admin/schemas';

export type ServiceInput = z.input<typeof serviceSchema>;

export async function saveService(
  input: ServiceInput,
  originalTag?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = serviceSchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const services = await getCollection('services');
    const now = new Date();

    const clash = await services.findOne({ tag: data.tag });
    if (clash && clash.tag !== originalTag) {
      return actionFailed(`Un service utilise déjà l'identifiant « ${data.tag} ».`);
    }

    const fields: Omit<ServiceDoc, '_id' | 'createdAt'> = {
      ...data,
      images: data.images.filter((image) => image.trim() !== ''),
      updatedAt: now,
    };

    if (originalTag) {
      const result = await services.updateOne({ tag: originalTag }, { $set: fields });
      if (result.matchedCount === 0) return actionFailed('Service introuvable.');
    } else {
      await services.insertOne({ ...fields, createdAt: now } as ServiceDoc);
    }

    // Les images des services alimentent aussi le carrousel de la page Examens.
    revalidateContent(CACHE_TAGS.services, '/admin/services');
    revalidateContent(CACHE_TAGS.exams);
    return actionOk(originalTag ? 'Service enregistré.' : 'Service créé.');
  });
}

export async function deleteService(tag: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const services = await getCollection('services');
    const result = await services.deleteOne({ tag });
    if (result.deletedCount === 0) return actionFailed('Service introuvable.');

    revalidateContent(CACHE_TAGS.services, '/admin/services');
    revalidateContent(CACHE_TAGS.exams);
    return actionOk('Service supprimé.');
  });
}
