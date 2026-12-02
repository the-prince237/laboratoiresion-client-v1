import type { Locale } from '@/i18n/routing';
import { getBlogSectionLinks } from './blogs';
import { getSiteSettings } from './site';
import type { PublicSiteSettings } from './types';

/** Lien de navigation vers une section de blog ; `icon` est un nom du registre. */
export type BlogNavLink = { title: string; link: string; icon: string };

/**
 * Données communes à l'ossature du site (en-tête, section contacts, pied de page).
 * Les layouts et pages serveur les chargent puis les transmettent en props aux
 * composants client, qui ne peuvent pas interroger MongoDB eux-mêmes.
 */
export type SiteChrome = {
  blogLinks: BlogNavLink[];
  site: PublicSiteSettings;
};

export async function getSiteChrome(locale: Locale): Promise<SiteChrome> {
  const [blogLinks, site] = await Promise.all([
    getBlogSectionLinks(locale),
    getSiteSettings(locale),
  ]);
  return { blogLinks, site };
}
