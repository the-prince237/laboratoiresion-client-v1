/**
 * Crée (ou vérifie) les index MongoDB attendus par l'application.
 * Opération idempotente, sans effet sur les données.
 *
 *   npm run db:setup
 */

import { loadEnv } from './load-env';

loadEnv();

async function main(): Promise<void> {
  if (!process.env.MONGODB_URI) {
    console.error(
      "\n✖ MONGODB_URI n'est pas défini. Copiez .env.example vers .env.local et renseignez-le.\n",
    );
    process.exit(1);
  }

  const { closeMongo, getDb } = await import('@/lib/db/client');
  const { ensureIndexes } = await import('@/lib/db/indexes');

  try {
    const db = await getDb();
    console.log(`\n▶ Base : ${db.databaseName}\n`);

    const indexes = await ensureIndexes();
    for (const index of indexes) console.log(`  ✔ ${index}`);

    console.log(`\n✔ ${indexes.length} index en place.\n`);
  } finally {
    await closeMongo();
  }
}

main().catch((error) => {
  console.error('\n✖', error instanceof Error ? error.message : error, '\n');
  process.exitCode = 1;
});
