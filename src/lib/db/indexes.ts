import { getDb } from './client';
import { COLLECTIONS } from './collections';

/**
 * Crée les index attendus par l'application. Idempotent : MongoDB ignore
 * un index déjà présent à l'identique. Appelé par `npm run db:setup` et par le seed.
 */
export async function ensureIndexes(): Promise<string[]> {
  const db = await getDb();
  const created: string[] = [];

  const run = async (collection: string, label: string, fn: () => Promise<unknown>) => {
    await fn();
    created.push(`${collection}.${label}`);
  };

  await run(COLLECTIONS.users, 'email (unique)', () =>
    db.collection(COLLECTIONS.users).createIndex({ email: 1 }, { unique: true }),
  );

  await run(COLLECTIONS.blogSections, 'tag (unique)', () =>
    db.collection(COLLECTIONS.blogSections).createIndex({ tag: 1 }, { unique: true }),
  );
  await run(COLLECTIONS.blogSections, 'order', () =>
    db.collection(COLLECTIONS.blogSections).createIndex({ order: 1 }),
  );

  await run(COLLECTIONS.blogArticles, 'sectionTag+tag (unique)', () =>
    db.collection(COLLECTIONS.blogArticles).createIndex({ sectionTag: 1, tag: 1 }, { unique: true }),
  );
  await run(COLLECTIONS.blogArticles, 'sectionTag+date', () =>
    db.collection(COLLECTIONS.blogArticles).createIndex({ sectionTag: 1, date: -1 }),
  );

  await run(COLLECTIONS.examCategories, 'tag (unique)', () =>
    db.collection(COLLECTIONS.examCategories).createIndex({ tag: 1 }, { unique: true }),
  );
  await run(COLLECTIONS.examCategories, 'order', () =>
    db.collection(COLLECTIONS.examCategories).createIndex({ order: 1 }),
  );

  await run(COLLECTIONS.services, 'tag (unique)', () =>
    db.collection(COLLECTIONS.services).createIndex({ tag: 1 }, { unique: true }),
  );

  await run(COLLECTIONS.researchUnits, 'urlSlug (unique)', () =>
    db.collection(COLLECTIONS.researchUnits).createIndex({ urlSlug: 1 }, { unique: true }),
  );

  await run(COLLECTIONS.agencies, 'slug (unique)', () =>
    db.collection(COLLECTIONS.agencies).createIndex({ slug: 1 }, { unique: true }),
  );
  await run(COLLECTIONS.agencies, 'city+order', () =>
    db.collection(COLLECTIONS.agencies).createIndex({ city: 1, order: 1 }),
  );

  await run(COLLECTIONS.siteSettings, 'key (unique)', () =>
    db.collection(COLLECTIONS.siteSettings).createIndex({ key: 1 }, { unique: true }),
  );

  return created;
}
