import type { IconType } from 'react-icons';

/**
 * Formes des anciennes données statiques de `src/data/`.
 *
 * Depuis la mise en place de l'administration, le site public lit son contenu
 * dans MongoDB (`src/lib/content/`). Ces fichiers ne sont plus servis au
 * visiteur : ils ne subsistent que comme source du script de migration
 * (`npm run seed`), qui les importe pour peupler la base la première fois.
 */

export type LegacyBlogArticle = {
  type: string;
  title: string;
  tag: string;
  pdfPath: string;
  image: string;
  number: number;
  date: string;
  pages: number;
  timeToRead: string;
  resume: string;
};

export type LegacyBlogSection = {
  label: string;
  tag: string;
  Icon: IconType;
  articles?: LegacyBlogArticle[];
};
