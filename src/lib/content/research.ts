import { unstable_cache } from 'next/cache';
import type { Locale } from '@/i18n/routing';
import { tryGetCollection } from '@/lib/db/collections';
import type { ResearchUnitDoc } from '@/lib/db/types';
import { pickText } from './localized';
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from './tags';
import type { PublicResearchUnit } from './types';

type RawUnit = Omit<ResearchUnitDoc, '_id' | 'createdAt' | 'updatedAt'>;

const loadUnits = unstable_cache(
  async (): Promise<RawUnit[]> => {
    const collection = await tryGetCollection('researchUnits');
    if (!collection) return [];
    const docs = await collection
      .find({ isActive: { $ne: false } }, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
      .sort({ order: 1 })
      .toArray();
    return docs as RawUnit[];
  },
  ['content', 'research-units'],
  { tags: [CACHE_TAGS.research], revalidate: CONTENT_REVALIDATE_SECONDS },
);

export async function getResearchUnits(locale: Locale): Promise<PublicResearchUnit[]> {
  const units = await loadUnits();

  return units.map((unit) => ({
    urlSlug: unit.urlSlug,
    title: pickText(unit.title, locale),
    short: pickText(unit.short, locale),
    description: pickText(unit.description, locale),
    image: unit.image,
    imageAlt: pickText(unit.imageAlt, locale),
    icon: unit.icon,
    route: `/research/${unit.urlSlug}`,
  }));
}

export async function getResearchUnit(
  locale: Locale,
  urlSlug: string,
): Promise<PublicResearchUnit | undefined> {
  const units = await getResearchUnits(locale);
  return units.find((unit) => unit.urlSlug === urlSlug);
}
