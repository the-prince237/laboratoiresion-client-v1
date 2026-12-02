'use server';

import { z } from 'zod';
import { getCollection } from '@/lib/db/collections';
import type { AgencyDoc, SiteSettingsDoc } from '@/lib/db/types';
import { requireAdminForAction } from '@/lib/auth/guard';
import { CACHE_TAGS } from '@/lib/content/tags';
import {
  actionFailed,
  actionOk,
  revalidateContent,
  runAction,
  type ActionResult,
} from '@/lib/admin/result';
import { agencySchema, firstIssueMessage, siteSettingsSchema } from '@/lib/admin/schemas';

export type AgencyInput = z.input<typeof agencySchema>;
export type SiteSettingsInput = z.input<typeof siteSettingsSchema>;

function refresh(): void {
  revalidateContent(CACHE_TAGS.site, '/admin/contacts');
}

export async function saveAgency(
  input: AgencyInput,
  originalSlug?: string,
): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = agencySchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const agencies = await getCollection('agencies');
    const now = new Date();

    const clash = await agencies.findOne({ slug: data.slug });
    if (clash && clash.slug !== originalSlug) {
      return actionFailed(`Une agence utilise déjà l'identifiant « ${data.slug} ».`);
    }

    const fields: Omit<AgencyDoc, '_id' | 'createdAt'> = {
      ...data,
      phones: data.phones.map((phone) => phone.trim()).filter(Boolean),
      services: data.services.filter((service) => service.fr.trim() !== ''),
      badges: data.badges.filter((badge) => badge.fr.trim() !== ''),
      updatedAt: now,
    };

    if (originalSlug) {
      const result = await agencies.updateOne({ slug: originalSlug }, { $set: fields });
      if (result.matchedCount === 0) return actionFailed('Agence introuvable.');
    } else {
      await agencies.insertOne({ ...fields, createdAt: now } as AgencyDoc);
    }

    refresh();
    return actionOk(originalSlug ? 'Agence enregistrée.' : 'Agence créée.');
  });
}

export async function deleteAgency(slug: string): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const agencies = await getCollection('agencies');
    const result = await agencies.deleteOne({ slug });
    if (result.deletedCount === 0) return actionFailed('Agence introuvable.');

    refresh();
    return actionOk('Agence supprimée.');
  });
}

export async function saveSiteSettings(input: SiteSettingsInput): Promise<ActionResult> {
  return runAction(async () => {
    await requireAdminForAction();

    const parsed = siteSettingsSchema.safeParse(input);
    if (!parsed.success) return actionFailed(firstIssueMessage(parsed.error));
    const data = parsed.data;

    const duplicateKey = data.socials
      .map((social) => social.key)
      .find((key, index, all) => all.indexOf(key) !== index);
    if (duplicateKey) {
      return actionFailed(`Le réseau « ${duplicateKey} » est déclaré deux fois.`);
    }

    const settings = await getCollection('siteSettings');
    const now = new Date();

    await settings.updateOne(
      { key: 'site' },
      {
        $set: { ...data, key: 'site', updatedAt: now } as Partial<SiteSettingsDoc>,
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );

    refresh();
    return actionOk('Informations de contact enregistrées.');
  });
}
