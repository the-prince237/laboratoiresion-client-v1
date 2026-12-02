import { MongoClient, type Db } from 'mongodb';

/**
 * Connexion MongoDB partagée.
 *
 * Deux portes d'entrée :
 *  - `getDb()` lève une erreur si la base n'est pas joignable. À utiliser côté
 *    administration, où l'échec doit être visible.
 *  - `tryGetDb()` renvoie `null` en cas d'absence de configuration ou d'échec de
 *    connexion. À utiliser par le site public et au build, pour qu'une base
 *    injoignable n'empêche jamais `next build` d'aboutir.
 */

const DEFAULT_DB_NAME = 'laboratoiresion';

/** Durée pendant laquelle un échec de connexion est mémorisé, pour ne pas retenter à chaque requête. */
const FAILURE_COOLDOWN_MS = 10_000;

type MongoCache = {
  client?: MongoClient;
  promise?: Promise<MongoClient>;
  lastFailureAt?: number;
};

// Réutilise la connexion entre les rechargements à chaud de Next en développement.
const globalForMongo = globalThis as typeof globalThis & {
  __sionMongo?: MongoCache;
};

const cache: MongoCache = (globalForMongo.__sionMongo ??= {});

export function getMongoUri(): string | undefined {
  const uri = process.env.MONGODB_URI?.trim();
  return uri ? uri : undefined;
}

export function getDbName(): string {
  return process.env.MONGODB_DB?.trim() || DEFAULT_DB_NAME;
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}

async function connect(uri: string): Promise<MongoClient> {
  if (cache.client) return cache.client;

  if (!cache.promise) {
    cache.promise = new MongoClient(uri, {
      // Échoue assez vite pour qu'un build ou une page ne reste pas bloqué.
      serverSelectionTimeoutMS: 8_000,
      connectTimeoutMS: 10_000,
      maxPoolSize: 10,
      retryWrites: true,
    })
      .connect()
      .then((client) => {
        cache.client = client;
        cache.lastFailureAt = undefined;
        return client;
      })
      .catch((error) => {
        cache.promise = undefined;
        cache.lastFailureAt = Date.now();
        throw error;
      });
  }

  return cache.promise;
}

/** Connexion à la base. Lève une erreur si `MONGODB_URI` manque ou si le cluster est injoignable. */
export async function getDb(): Promise<Db> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      "MONGODB_URI n'est pas défini. Renseignez-le dans .env.local (voir .env.example).",
    );
  }
  const client = await connect(uri);
  return client.db(getDbName());
}

/** Connexion « tolérante » : renvoie `null` plutôt que de lever une erreur. */
export async function tryGetDb(): Promise<Db | null> {
  const uri = getMongoUri();
  if (!uri) return null;

  if (
    !cache.client &&
    cache.lastFailureAt !== undefined &&
    Date.now() - cache.lastFailureAt < FAILURE_COOLDOWN_MS
  ) {
    return null;
  }

  try {
    const client = await connect(uri);
    return client.db(getDbName());
  } catch (error) {
    console.warn(
      '[mongo] base injoignable, contenu servi vide :',
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

/** Ferme la connexion. Utilisé par les scripts en ligne de commande. */
export async function closeMongo(): Promise<void> {
  const client = cache.client ?? (cache.promise ? await cache.promise.catch(() => undefined) : undefined);
  cache.client = undefined;
  cache.promise = undefined;
  await client?.close();
}
