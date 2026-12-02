'use server';

import { z } from 'zod';
import { getCollection } from '@/lib/db/collections';
import type { ResearchUnitDoc } from '@/lib/db/types';
import { requireAdminForAction } from '@/lib/auth/guard';
import { CACHE_TAGS } from '@/lib/content/tags';
import {
  actionFailed,
  actionOk,
  revalidateContent,
  runAction,
  type ActionResult,
} from '@/lib/admin/result';
import { firstIssueMessage, researchUnitSchema } from '@/lib/admin/schemas';

export type ResearchUnitInput = z.input<typeof researchUnitSchema>;

export async function saveResearchUnit(
  input: ResearchUnitInput,
  originalSlug?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = researchUnitSchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const units = await getCollection('researchUnits');
    const now = new Date();

    const clash = await units.findOne({ urlSlug: data.urlSlug });
    if (clash && clash.urlSlug !== originalSlug) {
      return actionFailed(`Une unité utilise déjà l'identifiant « ${data.urlSlug} ».`);
    }

    const fields: Omit<ResearchUnitDoc, '_id' | 'createdAt'> = { ...data, updatedAt: now };

    if (originalSlug) {
      const result = await units.updateOne({ urlSlug: originalSlug }, { $set: fields });
      if (result.matchedCount === 0) return actionFailed('Unité de recherche introuvable.');
    } else {
      await units.insertOne({ ...fields, createdAt: now } as ResearchUnitDoc);
    }

    revalidateContent(CACHE_TAGS.research, '/admin/research');
    return actionOk(originalSlug ? 'Unité enregistrée.' : 'Unité créée.');
  });
}

export async function deleteResearchUnit(urlSlug: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const units = await getCollection('researchUnits');
    const result = await units.deleteOne({ urlSlug });
    if (result.deletedCount === 0) return actionFailed('Unité de recherche introuvable.');

    revalidateContent(CACHE_TAGS.research, '/admin/research');
    return actionOk('Unité supprimée.');
  });
}
