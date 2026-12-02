/**
 * Étiquettes de cache utilisées par `unstable_cache` côté lecture et par
 * `revalidateTag` après chaque écriture dans l'administration.
 */
export const CACHE_TAGS = {
  blogs: 'content:blogs',
  exams: 'content:exams',
  services: 'content:services',
  research: 'content:research',
  site: 'content:site',
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/** Durée de vie du cache de lecture, en secondes. */
export const CONTENT_REVALIDATE_SECONDS = 300;
