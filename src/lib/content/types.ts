/**
 * Formes « publiques » du contenu : déjà résolues dans une langue, sérialisables,
 * donc transmissibles d'un composant serveur vers un composant client.
 * Les icônes y sont des noms (voir `@/lib/icons/registry`), pas des composants.
 */

export type PublicBlogArticle = {
  type: 'pdf';
  tag: string;
  title: string;
  resume: string;
  timeToRead: string;
  pdfPath: string;
  pages: number;
  image: string;
  number: number;
  date: string;
};

export type PublicBlogSection = {
  tag: string;
  label: string;
  icon: string;
  articles: PublicBlogArticle[];
};

export type PublicExamColumn = {
  tag: string;
  label: string;
};

export type PublicExamRow = Record<string, string>;

export type PublicExamCategory = {
  tag: string;
  label: string;
  description: string;
  columns: PublicExamColumn[];
  exams: PublicExamRow[];
};

export type PublicServiceItem = {
  title: string;
  description: string;
  image: string;
  link: string;
};

export type PublicServiceFaq = {
  question: string;
  answer: string;
  icon: string;
};

export type PublicService = {
  tag: string;
  title: string;
  description: string;
  images: string[];
  content: {
    title: string;
    description: string;
    items: PublicServiceItem[];
    faq: PublicServiceFaq[];
  };
};

export type PublicResearchUnit = {
  urlSlug: string;
  title: string;
  short: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: string;
  route: string;
};

export type PublicAgency = {
  slug: string;
  name: string;
  address: string;
  phones: string[];
  email: string;
  services: string[];
  badges: string[];
  coordinates: { lat: number; lng: number } | null;
};

export type PublicCityAgencies = {
  city: string;
  agencies: PublicAgency[];
};

export type PublicSocialLink = {
  key: string;
  name: string;
  url: string;
  icon: string;
  description: string;
  gradient: string;
  shadowColor: string;
};

export type PublicSiteSettings = {
  contact: {
    primaryPhone: string;
    secondaryPhone: string;
    whatsappPhone: string;
    email: string;
  };
  contactSocials: PublicSocialLink[];
  footerSocials: PublicSocialLink[];
};
