import { unstable_cache } from 'next/cache';
import type { Locale } from '@/i18n/routing';
import { tryGetCollection } from '@/lib/db/collections';
import type { AgencyDoc, SiteSettingsDoc, SocialLinkDoc } from '@/lib/db/types';
import { DEFAULT_SITE_SETTINGS } from './defaults';
import { pickText } from './localized';
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from './tags';
import type { PublicCityAgencies, PublicSiteSettings, PublicSocialLink } from './types';

type RawAgency = Omit<AgencyDoc, '_id' | 'createdAt' | 'updatedAt'>;
type RawSettings = Omit<SiteSettingsDoc, '_id' | 'createdAt' | 'updatedAt'>;

const loadAgencies = unstable_cache(
  async (): Promise<RawAgency[]> => {
    const collection = await tryGetCollection('agencies');
    if (!collection) return [];
    const docs = await collection
      .find({ isActive: { $ne: false } }, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
      .sort({ order: 1 })
      .toArray();
    return docs as RawAgency[];
  },
  ['content', 'agencies'],
  { tags: [CACHE_TAGS.site], revalidate: CONTENT_REVALIDATE_SECONDS },
);

const loadSettings = unstable_cache(
  async (): Promise<RawSettings | null> => {
    const collection = await tryGetCollection('siteSettings');
    if (!collection) return null;
    const doc = await collection.findOne(
      { key: 'site' },
      { projection: { _id: 0, createdAt: 0, updatedAt: 0 } },
    );
    return (doc as RawSettings | null) ?? null;
  },
  ['content', 'site-settings'],
  { tags: [CACHE_TAGS.site], revalidate: CONTENT_REVALIDATE_SECONDS },
);

/**
 * Agences regroupées par ville, dans l'ordre d'apparition des villes.
 * L'ordre des villes suit le champ `order` de leur première agence.
 */
export async function getAgenciesByCity(locale: Locale): Promise<PublicCityAgencies[]> {
  const agencies = await loadAgencies();
  const cities: PublicCityAgencies[] = [];

  for (const agency of agencies) {
    let city = cities.find((entry) => entry.city === agency.city);
    if (!city) {
      city = { city: agency.city, agencies: [] };
      cities.push(city);
    }
    city.agencies.push({
      slug: agency.slug,
      name: agency.name,
      address: pickText(agency.address, locale),
      phones: agency.phones,
      email: agency.email,
      services: agency.services.map((service) => pickText(service, locale)),
      badges: agency.badges.map((badge) => pickText(badge, locale)),
      coordinates: agency.coordinates ?? null,
    });
  }

  return cities;
}

function toPublicSocial(social: SocialLinkDoc, locale: Locale): PublicSocialLink {
  return {
    key: social.key,
    name: social.name,
    url: social.url,
    icon: social.icon,
    description: pickText(social.description, locale),
    gradient: social.gradient,
    shadowColor: social.shadowColor,
  };
}

export async function getSiteSettings(locale: Locale): Promise<PublicSiteSettings> {
  const settings = await loadSettings();
  if (!settings) return DEFAULT_SITE_SETTINGS;

  const socials = [...(settings.socials ?? [])].sort((a, b) => a.order - b.order);

  return {
    contact: {
      primaryPhone: settings.contact?.primaryPhone ?? '',
      secondaryPhone: settings.contact?.secondaryPhone ?? '',
      whatsappPhone: settings.contact?.whatsappPhone ?? '',
      email: settings.contact?.email ?? '',
    },
    contactSocials: socials
      .filter((social) => social.showInContacts !== false)
      .map((social) => toPublicSocial(social, locale)),
    footerSocials: socials
      .filter((social) => social.showInFooter !== false)
      .map((social) => toPublicSocial(social, locale)),
  };
}
