import type { Locale } from '@/i18n/routing';
import type { LocalizedNumber, LocalizedText } from '@/lib/db/types';

/** Lit la valeur d'une langue, en retombant sur le français si la traduction manque. */
export function pickText(value: LocalizedText | undefined, locale: Locale): string {
  if (!value) return '';
  const localized = value[locale];
  if (typeof localized === 'string' && localized.trim() !== '') return localized;
  return value.fr ?? '';
}

export function pickNumber(value: LocalizedNumber | undefined, locale: Locale): number {
  if (!value) return 0;
  const localized = value[locale];
  return Number.isFinite(localized) ? localized : (value.fr ?? 0);
}

/** Construit une valeur bilingue à partir d'une chaîne unique. */
export function sameText(value: string): LocalizedText {
  return { fr: value, en: value };
}

export function sameNumber(value: number): LocalizedNumber {
  return { fr: value, en: value };
}

export function makeText(fr: string, en?: string): LocalizedText {
  return { fr, en: en ?? fr };
}

export function makeNumber(fr: number, en?: number): LocalizedNumber {
  return { fr, en: en ?? fr };
}

/** Normalise une entrée de formulaire potentiellement partielle. */
export function normalizeText(value: Partial<LocalizedText> | undefined | null): LocalizedText {
  return { fr: value?.fr?.toString() ?? '', en: value?.en?.toString() ?? '' };
}
