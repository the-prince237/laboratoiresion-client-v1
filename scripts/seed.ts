/**
 * Migration du contenu statique historique (`src/data/`) vers MongoDB.
 *
 *   npm run seed              # n'insère que ce qui manque, sans rien écraser
 *   npm run seed -- --force   # réécrit aussi les documents déjà présents
 *   npm run seed -- --print   # affiche le contenu converti, sans toucher la base
 *
 * Idempotent : sans `--force`, un document déjà en base est laissé intact, ce
 * qui permet de relancer le script sans perdre les modifications faites dans
 * l'administration.
 */

import { loadEnv } from './load-env';
import { buildSeedPlan, type SeedGroup } from './seed/build';

loadEnv();

const force = process.argv.includes('--force');
const printOnly = process.argv.includes('--print');

type Counters = { inserted: number; updated: number; skipped: number };

function summarize(counters: Record<string, Counters>): void {
  console.log('  Résultat :');
  for (const [label, counts] of Object.entries(counters)) {
    const parts = [`${counts.inserted} créé(s)`];
    if (counts.updated) parts.push(`${counts.updated} réécrit(s)`);
    if (counts.skipped) parts.push(`${counts.skipped} déjà présent(s), conservé(s)`);
    console.log(`    • ${label} : ${parts.join(', ')}`);
  }
}

function printPlan(plan: SeedGroup[]): void {
  console.log('\n▶ Contenu converti (aucune écriture)\n');
  for (const group of plan) {
    console.log(`── ${group.label} (${group.entries.length}) ─────────────`);
    console.log(JSON.stringify(group.entries.map((entry) => entry.fields), null, 2));
    console.log('');
  }
}

async function write(plan: SeedGroup[]): Promise<void> {
  // Importé tardivement : `--print` n'a alors besoin ni du pilote ni de la base.
  const { closeMongo, getDb } = await import('@/lib/db/client');
  const { collectionOf } = await import('@/lib/db/collections');
  const { ensureIndexes } = await import('@/lib/db/indexes');

  if (!process.env.MONGODB_URI) {
    console.error(
      "\n✖ MONGODB_URI n'est pas défini.\n" +
        '  Copiez .env.example vers .env.local et renseignez votre chaîne de connexion Atlas.\n',
    );
    process.exit(1);
  }

  console.log(`\n▶ Migration du contenu vers MongoDB${force ? ' (--force : réécriture)' : ''}\n`);

  try {
    const db = await getDb();
    console.log(`  Base : ${db.databaseName}`);

    const indexes = await ensureIndexes();
    console.log(`  Index vérifiés : ${indexes.length}\n`);

    const counters: Record<string, Counters> = {};

    for (const group of plan) {
      const counts: Counters = { inserted: 0, updated: 0, skipped: 0 };
      counters[group.label] = counts;
      const collection = collectionOf(db, group.collection);

      for (const entry of group.entries) {
        // Le typage générique des collections n'accepte pas un filtre dynamique.
        const existing = await collection.findOne(entry.filter as never);

        if (existing && !force) {
          counts.skipped += 1;
          continue;
        }

        const now = new Date();
        await collection.updateOne(
          entry.filter as never,
          {
            $set: { ...entry.fields, updatedAt: now } as never,
            $setOnInsert: { createdAt: now } as never,
          },
          { upsert: true },
        );

        if (existing) counts.updated += 1;
        else counts.inserted += 1;
      }
    }

    summarize(counters);

    const skipped = Object.values(counters).reduce((total, counts) => total + counts.skipped, 0);
    if (skipped > 0 && !force) {
      console.log(
        '\n  Des documents existaient déjà et ont été conservés.\n' +
          '  Relancez avec `npm run seed -- --force` pour les réécrire depuis les fichiers\n' +
          "  statiques — cela écrase les modifications faites dans l'administration.",
      );
    }

    console.log('\n✔ Terminé.\n');
  } finally {
    await closeMongo();
  }
}

async function main(): Promise<void> {
  const plan = buildSeedPlan();

  if (printOnly) {
    printPlan(plan);
    return;
  }

  await write(plan);
}

main().catch((error) => {
  console.error('\n✖ Migration interrompue :', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
