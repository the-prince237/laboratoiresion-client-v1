import { unstable_cache } from 'next/cache';
import type { Locale } from '@/i18n/routing';
import { tryGetCollection } from '@/lib/db/collections';
import type { BlogArticleDoc, BlogSectionDoc } from '@/lib/db/types';
import { pickNumber, pickText } from './localized';
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from './tags';
import type { PublicBlogArticle, PublicBlogSection } from './types';

type RawSection = Omit<BlogSectionDoc, '_id' | 'createdAt' | 'updatedAt'>;
type RawArticle = Omit<BlogArticleDoc, '_id' | 'createdAt' | 'updatedAt'>;

const loadSections = unstable_cache(
  async (): Promise<RawSection[]> => {
    const collection = await tryGetCollection('blogSections');
    if (!collection) return [];
    const docs = await collection
      .find({ isActive: { $ne: false } }, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
      .sort({ order: 1 })
      .toArray();
    return docs as RawSection[];
  },
  ['content', 'blog-sections'],
  { tags: [CACHE_TAGS.blogs], revalidate: CONTENT_REVALIDATE_SECONDS },
);

const loadArticles = unstable_cache(
  async (): Promise<RawArticle[]> => {
    const collection = await tryGetCollection('blogArticles');
    if (!collection) return [];
    const docs = await collection
      .find(
        { isPublished: { $ne: false } },
        { projection: { _id: 0, createdAt: 0, updatedAt: 0 } },
      )
      .sort({ number: 1 })
      .toArray();
    return docs as RawArticle[];
  },
  ['content', 'blog-articles'],
  { tags: [CACHE_TAGS.blogs], revalidate: CONTENT_REVALIDATE_SECONDS },
);

function toPublicArticle(article: RawArticle, locale: Locale): PublicBlogArticle {
  return {
    type: 'pdf',
    tag: article.tag,
    title: pickText(article.title, locale),
    resume: pickText(article.resume, locale),
    timeToRead: pickText(article.timeToRead, locale),
    pdfPath: pickText(article.pdfPath, locale),
    pages: pickNumber(article.pages, locale),
    image: article.image,
    number: article.number,
    date: article.date,
  };
}

const byDateDesc = (a: PublicBlogArticle, b: PublicBlogArticle) =>
  new Date(b.date).getTime() - new Date(a.date).getTime();

/**
 * Sections de blog avec leurs articles, dans la langue demandée.
 * Une section « latest » reprend les N articles les plus récents d'une autre section.
 */
export async function getBlogSections(locale: Locale): Promise<PublicBlogSection[]> {
  const [sections, articles] = await Promise.all([loadSections(), loadArticles()]);

  const bySection = new Map<string, PublicBlogArticle[]>();
  for (const article of articles) {
    const list = bySection.get(article.sectionTag) ?? [];
    list.push(toPublicArticle(article, locale));
    bySection.set(article.sectionTag, list);
  }

  return sections.map((section) => {
    const source = section.source ?? { type: 'manual' };
    const articlesForSection =
      source.type === 'latest'
        ? [...(bySection.get(source.fromTag) ?? [])].sort(byDateDesc).slice(0, source.limit)
        : (bySection.get(section.tag) ?? []).sort((a, b) => a.number - b.number);

    return {
      tag: section.tag,
      label: pickText(section.label, locale),
      icon: section.icon,
      articles: articlesForSection,
    };
  });
}

export async function getBlogSection(
  locale: Locale,
  tag: string,
): Promise<PublicBlogSection | undefined> {
  const sections = await getBlogSections(locale);
  return sections.find((section) => section.tag === tag);
}

export async function getBlogArticle(
  locale: Locale,
  sectionTag: string,
  articleTag: string,
): Promise<PublicBlogArticle | undefined> {
  const section = await getBlogSection(locale, sectionTag);
  return section?.articles.find((article) => article.tag === articleTag);
}

/** Liens de navigation vers les sections de blog (en-tête du site). */
export async function getBlogSectionLinks(
  locale: Locale,
): Promise<{ title: string; link: string; icon: string }[]> {
  const sections = await getBlogSections(locale);
  return sections.map((section) => ({
    title: section.label,
    link: `/blogs/${section.tag}`,
    icon: section.icon,
  }));
}
