import { getCollection } from '@/lib/db/collections';
import type {
  AgencyDoc,
  BlogArticleDoc,
  BlogSectionDoc,
  ExamCategoryDoc,
  ResearchUnitDoc,
  ServiceDoc,
  SiteSettingsDoc,
} from '@/lib/db/types';

/**
 * Lectures destinées à l'administration : documents bilingues complets, non
 * localisés et non mis en cache (l'éditeur doit toujours voir l'état réel).
 * Les valeurs renvoyées sont sérialisables, pour franchir la frontière
 * serveur → client des formulaires.
 */

type Admin<T> = Omit<T, '_id' | 'createdAt' | 'updatedAt'> & { id: string; updatedAt: string };

function toAdmin<T extends { _id?: { toHexString(): string }; createdAt: Date; updatedAt: Date }>(
  doc: T,
): Admin<T> {
  const { _id, createdAt, updatedAt, ...rest } = doc;
  void createdAt;
  return {
    ...(rest as unknown as Omit<T, '_id' | 'createdAt' | 'updatedAt'>),
    id: _id ? _id.toHexString() : '',
    updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : new Date().toISOString(),
  };
}

export type AdminBlogSection = Admin<BlogSectionDoc>;
export type AdminBlogArticle = Admin<BlogArticleDoc>;
export type AdminExamCategory = Admin<ExamCategoryDoc>;
export type AdminService = Admin<ServiceDoc>;
export type AdminResearchUnit = Admin<ResearchUnitDoc>;
export type AdminAgency = Admin<AgencyDoc>;
export type AdminSiteSettings = Admin<SiteSettingsDoc>;

/* ------------------------------------ Blog ------------------------------------ */

export async function listBlogSections(): Promise<AdminBlogSection[]> {
  const collection = await getCollection('blogSections');
  const docs = await collection.find({}).sort({ order: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getBlogSectionByTag(tag: string): Promise<AdminBlogSection | null> {
  const collection = await getCollection('blogSections');
  const doc = await collection.findOne({ tag });
  return doc ? toAdmin(doc) : null;
}

export async function listBlogArticles(sectionTag?: string): Promise<AdminBlogArticle[]> {
  const collection = await getCollection('blogArticles');
  const filter = sectionTag ? { sectionTag } : {};
  const docs = await collection.find(filter).sort({ sectionTag: 1, number: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getBlogArticleByTag(
  sectionTag: string,
  tag: string,
): Promise<AdminBlogArticle | null> {
  const collection = await getCollection('blogArticles');
  const doc = await collection.findOne({ sectionTag, tag });
  return doc ? toAdmin(doc) : null;
}

export async function countArticlesBySection(): Promise<Record<string, number>> {
  const collection = await getCollection('blogArticles');
  const rows = await collection
    .aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$sectionTag', count: { $sum: 1 } } },
    ])
    .toArray();
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
}

/* ---------------------------------- Examens ---------------------------------- */

export async function listExamCategories(): Promise<AdminExamCategory[]> {
  const collection = await getCollection('examCategories');
  const docs = await collection.find({}).sort({ order: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getExamCategoryByTag(tag: string): Promise<AdminExamCategory | null> {
  const collection = await getCollection('examCategories');
  const doc = await collection.findOne({ tag });
  return doc ? toAdmin(doc) : null;
}

/** Liste allégée : catégories sans leurs lignes, pour l'écran d'index. */
export async function listExamCategorySummaries(): Promise<
  { tag: string; label: AdminExamCategory['label']; order: number; isActive: boolean; rowCount: number }[]
> {
  const collection = await getCollection('examCategories');
  const rows = await collection
    .aggregate<{
      tag: string;
      label: AdminExamCategory['label'];
      order: number;
      isActive: boolean;
      rowCount: number;
    }>([
      { $sort: { order: 1 } },
      {
        $project: {
          _id: 0,
          tag: 1,
          label: 1,
          order: 1,
          isActive: 1,
          rowCount: { $size: { $ifNull: ['$rows', []] } },
        },
      },
    ])
    .toArray();
  return rows;
}

/* ---------------------------------- Services --------------------------------- */

export async function listServices(): Promise<AdminService[]> {
  const collection = await getCollection('services');
  const docs = await collection.find({}).sort({ order: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getServiceByTag(tag: string): Promise<AdminService | null> {
  const collection = await getCollection('services');
  const doc = await collection.findOne({ tag });
  return doc ? toAdmin(doc) : null;
}

/* --------------------------------- Recherche --------------------------------- */

export async function listResearchUnits(): Promise<AdminResearchUnit[]> {
  const collection = await getCollection('researchUnits');
  const docs = await collection.find({}).sort({ order: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getResearchUnitBySlug(urlSlug: string): Promise<AdminResearchUnit | null> {
  const collection = await getCollection('researchUnits');
  const doc = await collection.findOne({ urlSlug });
  return doc ? toAdmin(doc) : null;
}

/* ----------------------------- Agences & contacts ---------------------------- */

export async function listAgencies(): Promise<AdminAgency[]> {
  const collection = await getCollection('agencies');
  const docs = await collection.find({}).sort({ order: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getAgencyBySlug(slug: string): Promise<AdminAgency | null> {
  const collection = await getCollection('agencies');
  const doc = await collection.findOne({ slug });
  return doc ? toAdmin(doc) : null;
}

export async function getSiteSettings(): Promise<AdminSiteSettings | null> {
  const collection = await getCollection('siteSettings');
  const doc = await collection.findOne({ key: 'site' });
  return doc ? toAdmin(doc) : null;
}
