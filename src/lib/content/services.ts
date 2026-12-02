import { unstable_cache } from 'next/cache';
import type { Locale } from '@/i18n/routing';
import { tryGetCollection } from '@/lib/db/collections';
import type { ServiceDoc } from '@/lib/db/types';
import { pickText } from './localized';
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from './tags';
import type { PublicService } from './types';

type RawService = Omit<ServiceDoc, '_id' | 'createdAt' | 'updatedAt'>;

const loadServices = unstable_cache(
  async (): Promise<RawService[]> => {
    const collection = await tryGetCollection('services');
    if (!collection) return [];
    const docs = await collection
      .find({ isActive: { $ne: false } }, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
      .sort({ order: 1 })
      .toArray();
    return docs as RawService[];
  },
  ['content', 'services'],
  { tags: [CACHE_TAGS.services], revalidate: CONTENT_REVALIDATE_SECONDS },
);

export async function getServices(locale: Locale): Promise<PublicService[]> {
  const services = await loadServices();

  return services.map((service) => ({
    tag: service.tag,
    title: pickText(service.title, locale),
    description: pickText(service.description, locale),
    images: service.images,
    content: {
      title: pickText(service.content.title, locale),
      description: pickText(service.content.description, locale),
      items: service.content.items.map((item) => ({
        title: pickText(item.title, locale),
        description: pickText(item.description, locale),
        image: item.image,
        link: item.link,
      })),
      faq: service.content.faq.map((entry) => ({
        question: pickText(entry.question, locale),
        answer: pickText(entry.answer, locale),
        icon: entry.icon,
      })),
    },
  }));
}

export async function getService(locale: Locale, tag: string): Promise<PublicService | undefined> {
  const services = await getServices(locale);
  return services.find((service) => service.tag === tag);
}

/** Toutes les images des services : carrousel et vignettes, utilisé par la page Examens. */
export async function getServiceImages(locale: Locale): Promise<string[]> {
  const services = await getServices(locale);
  return [
    ...services.flatMap((service) => service.images),
    ...services.flatMap((service) => service.content.items.map((item) => item.image)),
  ].filter(Boolean);
}
