import type {
  BlogArticleDoc,
  BlogSectionDoc,
  ExamCategoryDoc,
  ExamRowDoc,
  LocalizedText,
  ResearchUnitDoc,
  ServiceDoc,
} from '@/lib/db/types';

import { blogSections as blogSectionsFr } from '@/data/blogs/fr';
import { blogSections as blogSectionsEn } from '@/data/blogs/en';
import { examsByCategories as examsFr } from '@/data/exams/fr';
import { examsByCategories as examsEn } from '@/data/exams/en';
import { services as servicesFr } from '@/data/services/fr';
import { services as servicesEn } from '@/data/services/en';
import { researchUnits as researchFr } from '@/data/research/fr';
import { researchUnits as researchEn } from '@/data/research/en';

import { seedAgencies } from './agencies';
import { seedSiteSettings } from './site-settings';
import { faqIconName, iconNameOf, serializeRichNode } from './serialize';

/**
 * Conversion des anciennes données statiques en documents MongoDB.
 *
 * Volontairement séparé de l'écriture : le plan peut être calculé et inspecté
 * (`npm run seed -- --print`) sans aucune connexion à la base.
 */

export type SeedEntry = {
  /** Clé naturelle qui identifie le document (sert de filtre d'upsert). */
  filter: Record<string, unknown>;
  fields: Record<string, unknown>;
};

export type SeedGroup = {
  collection:
    | 'blogSections'
    | 'blogArticles'
    | 'examCategories'
    | 'services'
    | 'researchUnits'
    | 'agencies'
    | 'siteSettings';
  label: string;
  entries: SeedEntry[];
};

const text = (fr: string | undefined, en: string | undefined): LocalizedText => ({
  fr: fr ?? '',
  en: en ?? fr ?? '',
});

/** Colonnes d'examens dont la valeur est identique dans les deux langues. */
const SHARED_COLUMNS = new Set([
  'code',
  'code_b',
  'b_code',
  'unit_price',
  'insurance_price',
  'cession_price',
]);

const WHATS_NEW_TAG = 'quoi-de-neuf-sion';

function buildBlog(): SeedGroup[] {
  const sections: SeedEntry[] = [];
  const articles: SeedEntry[] = [];

  const whatsNewTags = new Set(
    blogSectionsFr.find((section) => section.tag === WHATS_NEW_TAG)?.articles?.map((a) => a.tag) ??
      [],
  );

  for (const [index, sectionFr] of blogSectionsFr.entries()) {
    const sectionEn = blogSectionsEn.find((candidate) => candidate.tag === sectionFr.tag);
    const ownArticles = sectionFr.articles ?? [];

    /**
     * « Actualités Médicales » recopiait en dur les six articles les plus récents
     * de « Quoi de neuf SION ». On le traduit en section dynamique plutôt qu'en
     * duplication d'articles : une seule fiche à maintenir dans l'administration.
     */
    const isDerived =
      sectionFr.tag !== WHATS_NEW_TAG &&
      ownArticles.length > 0 &&
      ownArticles.every((article) => whatsNewTags.has(article.tag));

    const source: BlogSectionDoc['source'] = isDerived
      ? { type: 'latest', fromTag: WHATS_NEW_TAG, limit: ownArticles.length }
      : { type: 'manual' };

    sections.push({
      filter: { tag: sectionFr.tag },
      fields: {
        tag: sectionFr.tag,
        label: text(sectionFr.label, sectionEn?.label),
        icon: iconNameOf(sectionFr.Icon, 'newspaper'),
        order: index,
        isActive: true,
        source,
      } satisfies Partial<BlogSectionDoc>,
    });

    if (isDerived) continue;

    for (const articleFr of ownArticles) {
      const articleEn = sectionEn?.articles?.find((candidate) => candidate.tag === articleFr.tag);

      articles.push({
        filter: { sectionTag: sectionFr.tag, tag: articleFr.tag },
        fields: {
          sectionTag: sectionFr.tag,
          tag: articleFr.tag,
          title: text(articleFr.title, articleEn?.title),
          resume: text(articleFr.resume, articleEn?.resume),
          timeToRead: text(articleFr.timeToRead, articleEn?.timeToRead),
          pdfPath: text(articleFr.pdfPath, articleEn?.pdfPath),
          pages: { fr: articleFr.pages, en: articleEn?.pages ?? articleFr.pages },
          image: articleFr.image,
          number: articleFr.number,
          date: articleFr.date,
          isPublished: true,
        } satisfies Partial<BlogArticleDoc>,
      });
    }
  }

  return [
    { collection: 'blogSections', label: 'sections de blog', entries: sections },
    { collection: 'blogArticles', label: 'articles', entries: articles },
  ];
}

function buildExams(): SeedGroup {
  const entries: SeedEntry[] = examsFr.map((categoryFr, index) => {
    const categoryEn = examsEn.find((candidate) => candidate.tag === categoryFr.tag);

    const columns = categoryFr.columns.map((column, columnIndex) => ({
      tag: column.tag,
      label: text(column.label, categoryEn?.columns[columnIndex]?.label),
      localized: !SHARED_COLUMNS.has(column.tag),
    }));

    const asString = (value: unknown) =>
      value === null || value === undefined ? '' : String(value);

    const rows: ExamRowDoc[] = categoryFr.exams.map((rowFr, rowIndex) => {
      // Les deux langues listent les mêmes examens : on rapproche par code
      // quand il existe, sinon par position dans la liste.
      const rowEn =
        (rowFr.code
          ? categoryEn?.exams.find((candidate) => candidate.code === rowFr.code)
          : undefined) ?? categoryEn?.exams[rowIndex];

      const row: ExamRowDoc = {};
      for (const column of columns) {
        const valueFr = asString(rowFr[column.tag]);
        row[column.tag] = column.localized
          ? text(valueFr, asString(rowEn?.[column.tag]))
          : { fr: valueFr, en: valueFr };
      }
      return row;
    });

    return {
      filter: { tag: categoryFr.tag },
      fields: {
        tag: categoryFr.tag,
        label: text(categoryFr.label, categoryEn?.label),
        description: text(categoryFr.description, categoryEn?.description),
        columns,
        rows,
        order: index,
        isActive: true,
      } satisfies Partial<ExamCategoryDoc>,
    };
  });

  return { collection: 'examCategories', label: 'catégories d’examens', entries };
}

function buildServices(): SeedGroup {
  const entries: SeedEntry[] = servicesFr.map((serviceFr, index) => {
    const serviceEn = servicesEn.find((candidate) => candidate.tag === serviceFr.tag);

    return {
      filter: { tag: serviceFr.tag },
      fields: {
        tag: serviceFr.tag,
        title: text(
          serializeRichNode(serviceFr.title),
          serviceEn ? serializeRichNode(serviceEn.title) : undefined,
        ),
        description: text(
          serializeRichNode(serviceFr.description),
          serviceEn ? serializeRichNode(serviceEn.description) : undefined,
        ),
        images: serviceFr.images,
        content: {
          title: text(serviceFr.content.title, serviceEn?.content.title),
          description: text(serviceFr.content.description, serviceEn?.content.description),
          items: serviceFr.content.items.map((item, itemIndex) => {
            const itemEn = serviceEn?.content.items[itemIndex];
            return {
              title: text(item.title, itemEn?.title),
              description: text(item.description, itemEn?.description),
              image: item.image,
              link: item.link,
            };
          }),
          faq: serviceFr.content.faq.map((entry, faqIndex) => {
            const entryEn = serviceEn?.content.faq[faqIndex];
            return {
              question: text(entry.question, entryEn?.question),
              answer: text(entry.answer, entryEn?.answer),
              icon: faqIconName(entry.Icon),
            };
          }),
        },
        order: index,
        isActive: true,
      } satisfies Partial<ServiceDoc>,
    };
  });

  return { collection: 'services', label: 'services', entries };
}

/**
 * Icône de repli par unité de recherche, lorsque le composant d'origine n'a pas
 * d'équivalent exact dans le registre (`FaBacteria` a été remplacé par une
 * icône lucide pour ne pas embarquer un pack `react-icons` supplémentaire sur
 * toutes les pages du site).
 */
const RESEARCH_ICON_FALLBACKS: Record<string, string> = {
  'bacteriologie-medicale': 'bacteria',
};

function buildResearch(): SeedGroup {
  const entries: SeedEntry[] = researchFr.map((unitFr, index) => {
    const unitEn = researchEn.find((candidate) => candidate.urlSlug === unitFr.urlSlug);

    return {
      filter: { urlSlug: unitFr.urlSlug },
      fields: {
        urlSlug: unitFr.urlSlug,
        title: text(unitFr.title, unitEn?.title),
        short: text(unitFr.short, unitEn?.short),
        description: text(unitFr.description, unitEn?.description),
        image: unitFr.image,
        imageAlt: text(unitFr.imageAlt, unitEn?.imageAlt),
        icon: iconNameOf(
          unitFr.Icon,
          RESEARCH_ICON_FALLBACKS[unitFr.urlSlug] ?? 'microscope',
        ),
        order: index,
        isActive: true,
      } satisfies Partial<ResearchUnitDoc>,
    };
  });

  return { collection: 'researchUnits', label: 'unités de recherche', entries };
}

function buildContacts(): SeedGroup[] {
  return [
    {
      collection: 'agencies',
      label: 'agences',
      entries: seedAgencies.map((agency) => ({
        filter: { slug: agency.slug },
        fields: agency,
      })),
    },
    {
      collection: 'siteSettings',
      label: 'réglages du site',
      entries: [{ filter: { key: 'site' }, fields: seedSiteSettings }],
    },
  ];
}

export function buildSeedPlan(): SeedGroup[] {
  return [
    ...buildBlog(),
    buildExams(),
    buildServices(),
    buildResearch(),
    ...buildContacts(),
  ];
}
