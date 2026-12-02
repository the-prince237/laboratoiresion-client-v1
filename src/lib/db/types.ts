import type { ObjectId } from 'mongodb';

/** Les deux langues du site. Toute chaîne éditoriale est stockée sous cette forme. */
export type LocalizedText = { fr: string; en: string };

/** Valeur numérique pouvant différer d'une langue à l'autre (ex: nombre de pages d'un PDF). */
export type LocalizedNumber = { fr: number; en: number };

export type WithTimestamps = {
  createdAt: Date;
  updatedAt: Date;
};

/* -------------------------------------------------------------------------- */
/*                                Utilisateurs                                */
/* -------------------------------------------------------------------------- */

export type AdminRole = 'admin' | 'editor';

export type AdminUserDoc = WithTimestamps & {
  _id?: ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: Date | null;
};

/* -------------------------------------------------------------------------- */
/*                                    Blog                                    */
/* -------------------------------------------------------------------------- */

/**
 * Une section de blog liste soit ses propres articles (`manual`),
 * soit les N articles les plus récents d'une autre section (`latest`).
 * Le second mode reproduit la section « Actualités Médicales » historique.
 */
export type BlogSectionSource =
  | { type: 'manual' }
  | { type: 'latest'; fromTag: string; limit: number };

export type BlogSectionDoc = WithTimestamps & {
  _id?: ObjectId;
  tag: string;
  label: LocalizedText;
  icon: string;
  order: number;
  isActive: boolean;
  source: BlogSectionSource;
};

export type BlogArticleDoc = WithTimestamps & {
  _id?: ObjectId;
  sectionTag: string;
  tag: string;
  title: LocalizedText;
  resume: LocalizedText;
  timeToRead: LocalizedText;
  /** Chemin du PDF par langue : un fichier GridFS (/api/files/...) ou un chemin /public. */
  pdfPath: LocalizedText;
  pages: LocalizedNumber;
  image: string;
  number: number;
  /** Date de publication au format YYYY-MM-DD. */
  date: string;
  isPublished: boolean;
};

/* -------------------------------------------------------------------------- */
/*                                  Examens                                   */
/* -------------------------------------------------------------------------- */

export type ExamColumnDoc = {
  tag: string;
  label: LocalizedText;
  /** Si false, la valeur est identique dans les deux langues (codes, prix…). */
  localized: boolean;
};

/** Une ligne d'examen : une valeur bilingue par colonne, indexée par `tag` de colonne. */
export type ExamRowDoc = Record<string, LocalizedText>;

export type ExamCategoryDoc = WithTimestamps & {
  _id?: ObjectId;
  tag: string;
  label: LocalizedText;
  description: LocalizedText;
  columns: ExamColumnDoc[];
  rows: ExamRowDoc[];
  order: number;
  isActive: boolean;
};

/* -------------------------------------------------------------------------- */
/*                                  Services                                  */
/* -------------------------------------------------------------------------- */

export type ServiceItemDoc = {
  title: LocalizedText;
  description: LocalizedText;
  image: string;
  link: string;
};

export type ServiceFaqDoc = {
  question: LocalizedText;
  answer: LocalizedText;
  icon: string;
};

export type ServiceDoc = WithTimestamps & {
  _id?: ObjectId;
  tag: string;
  /** Texte enrichi léger : `**gras**` est rendu en gras. */
  title: LocalizedText;
  description: LocalizedText;
  images: string[];
  content: {
    title: LocalizedText;
    description: LocalizedText;
    items: ServiceItemDoc[];
    faq: ServiceFaqDoc[];
  };
  order: number;
  isActive: boolean;
};

/* -------------------------------------------------------------------------- */
/*                                  Recherche                                 */
/* -------------------------------------------------------------------------- */

export type ResearchUnitDoc = WithTimestamps & {
  _id?: ObjectId;
  urlSlug: string;
  title: LocalizedText;
  short: LocalizedText;
  description: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  icon: string;
  order: number;
  isActive: boolean;
};

/* -------------------------------------------------------------------------- */
/*                          Agences & infos de contact                        */
/* -------------------------------------------------------------------------- */

export type AgencyDoc = WithTimestamps & {
  _id?: ObjectId;
  slug: string;
  city: string;
  name: string;
  address: LocalizedText;
  phones: string[];
  email: string;
  services: LocalizedText[];
  badges: LocalizedText[];
  coordinates: { lat: number; lng: number } | null;
  order: number;
  isActive: boolean;
};

export type SocialLinkDoc = {
  key: string;
  name: string;
  url: string;
  icon: string;
  description: LocalizedText;
  /** Classes Tailwind du dégradé de la carte, ex. `from-blue-600 to-blue-500`. */
  gradient: string;
  /** Couleur rgba() du halo au survol. */
  shadowColor: string;
  showInContacts: boolean;
  showInFooter: boolean;
  order: number;
};

export type SiteSettingsDoc = WithTimestamps & {
  _id?: ObjectId;
  /** Clé fixe : il n'existe qu'un seul document de réglages. */
  key: 'site';
  contact: {
    primaryPhone: string;
    secondaryPhone: string;
    whatsappPhone: string;
    email: string;
  };
  socials: SocialLinkDoc[];
};
