import { unstable_cache } from 'next/cache';
import type { Locale } from '@/i18n/routing';
import { tryGetCollection } from '@/lib/db/collections';
import type { ExamCategoryDoc } from '@/lib/db/types';
import { pickText } from './localized';
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from './tags';
import type { PublicExamCategory } from './types';

type RawCategory = Omit<ExamCategoryDoc, '_id' | 'createdAt' | 'updatedAt'>;

const loadCategories = unstable_cache(
  async (): Promise<RawCategory[]> => {
    const collection = await tryGetCollection('examCategories');
    if (!collection) return [];
    const docs = await collection
      .find({ isActive: { $ne: false } }, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
      .sort({ order: 1 })
      .toArray();
    return docs as RawCategory[];
  },
  ['content', 'exam-categories'],
  { tags: [CACHE_TAGS.exams], revalidate: CONTENT_REVALIDATE_SECONDS },
);

export async function getExamCategories(locale: Locale): Promise<PublicExamCategory[]> {
  const categories = await loadCategories();

  return categories.map((category) => ({
    tag: category.tag,
    label: pickText(category.label, locale),
    description: pickText(category.description, locale),
    columns: category.columns.map((column) => ({
      tag: column.tag,
      label: pickText(column.label, locale),
    })),
    exams: category.rows.map((row) => {
      const localizedRow: Record<string, string> = {};
      for (const [columnTag, value] of Object.entries(row)) {
        localizedRow[columnTag] = pickText(value, locale);
      }
      return localizedRow;
    }),
  }));
}

export async function getExamCategory(
  locale: Locale,
  tag: string,
): Promise<PublicExamCategory | undefined> {
  const categories = await getExamCategories(locale);
  return categories.find((category) => category.tag === tag);
}

/**
 * Libellés de tous les examens, utilisés comme mots-clés SEO.
 * Reprend la première colonne « nom » disponible de chaque catégorie.
 */
export async function getExamNames(locale: Locale): Promise<string[]> {
  const categories = await getExamCategories(locale);
  const names = new Set<string>();

  for (const category of categories) {
    const nameColumn =
      category.columns.find((column) => column.tag === 'name')?.tag ??
      category.columns.find((column) => column.tag !== 'code')?.tag;
    if (!nameColumn) continue;
    for (const row of category.exams) {
      const value = row[nameColumn];
      if (value) names.add(value);
    }
  }

  return [...names];
}
