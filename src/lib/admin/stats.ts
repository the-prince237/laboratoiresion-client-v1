import { getDb } from '@/lib/db/client';
import { COLLECTIONS, MEDIA_BUCKET } from '@/lib/db/collections';

export type ContentStats = {
  blogSections: number;
  blogArticles: number;
  examCategories: number;
  examRows: number;
  services: number;
  researchUnits: number;
  agencies: number;
  mediaFiles: number;
  users: number;
};

export type StatsResult =
  | { ok: true; stats: ContentStats; dbName: string }
  | { ok: false; message: string };

/** Compteurs du tableau de bord. Un échec de base est renvoyé, pas levé. */
export async function getContentStats(): Promise<StatsResult> {
  try {
    const db = await getDb();

    const [
      blogSections,
      blogArticles,
      examCategories,
      services,
      researchUnits,
      agencies,
      mediaFiles,
      users,
      examRowsAgg,
    ] = await Promise.all([
      db.collection(COLLECTIONS.blogSections).countDocuments(),
      db.collection(COLLECTIONS.blogArticles).countDocuments(),
      db.collection(COLLECTIONS.examCategories).countDocuments(),
      db.collection(COLLECTIONS.services).countDocuments(),
      db.collection(COLLECTIONS.researchUnits).countDocuments(),
      db.collection(COLLECTIONS.agencies).countDocuments(),
      db.collection(`${MEDIA_BUCKET}.files`).countDocuments(),
      db.collection(COLLECTIONS.users).countDocuments(),
      db
        .collection(COLLECTIONS.examCategories)
        .aggregate<{ total: number }>([
          { $group: { _id: null, total: { $sum: { $size: { $ifNull: ['$rows', []] } } } } },
          { $project: { _id: 0, total: 1 } },
        ])
        .toArray(),
    ]);

    return {
      ok: true,
      dbName: db.databaseName,
      stats: {
        blogSections,
        blogArticles,
        examCategories,
        examRows: examRowsAgg[0]?.total ?? 0,
        services,
        researchUnits,
        agencies,
        mediaFiles,
        users,
      },
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : 'Connexion à la base de données impossible.',
    };
  }
}
