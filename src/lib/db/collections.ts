import type { Collection, Db } from 'mongodb';
import { getDb, tryGetDb } from './client';
import type {
  AdminUserDoc,
  AgencyDoc,
  BlogArticleDoc,
  BlogSectionDoc,
  ExamCategoryDoc,
  ResearchUnitDoc,
  ServiceDoc,
  SiteSettingsDoc,
} from './types';

export const COLLECTIONS = {
  users: 'admin_users',
  blogSections: 'blog_sections',
  blogArticles: 'blog_articles',
  examCategories: 'exam_categories',
  services: 'services',
  researchUnits: 'research_units',
  agencies: 'agencies',
  siteSettings: 'site_settings',
} as const;

/** Nom du bucket GridFS qui héberge les PDF et images téléversés. */
export const MEDIA_BUCKET = 'media';

type Schema = {
  users: AdminUserDoc;
  blogSections: BlogSectionDoc;
  blogArticles: BlogArticleDoc;
  examCategories: ExamCategoryDoc;
  services: ServiceDoc;
  researchUnits: ResearchUnitDoc;
  agencies: AgencyDoc;
  siteSettings: SiteSettingsDoc;
};

export function collectionOf<K extends keyof Schema>(db: Db, key: K): Collection<Schema[K]> {
  return db.collection<Schema[K]>(COLLECTIONS[key]);
}

/** Collection via une connexion stricte : lève une erreur si la base est injoignable. */
export async function getCollection<K extends keyof Schema>(key: K): Promise<Collection<Schema[K]>> {
  const db = await getDb();
  return collectionOf(db, key);
}

/** Collection via une connexion tolérante : renvoie `null` si la base est injoignable. */
export async function tryGetCollection<K extends keyof Schema>(
  key: K,
): Promise<Collection<Schema[K]> | null> {
  const db = await tryGetDb();
  return db ? collectionOf(db, key) : null;
}
