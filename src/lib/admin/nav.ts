/** Entrées du menu latéral de l'administration. */
export type AdminNavItem = {
  href: string;
  label: string;
  description: string;
  icon: string;
  /** Réservé aux comptes `admin` (par opposition à `editor`). */
  adminOnly?: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  {
    href: '/admin',
    label: 'Tableau de bord',
    description: "Vue d'ensemble du contenu",
    icon: 'list',
  },
  {
    href: '/admin/blogs',
    label: 'Blog & articles',
    description: 'Sections et articles PDF',
    icon: 'newspaper',
  },
  {
    href: '/admin/exams',
    label: 'Examens',
    description: 'Catalogue et tarifs',
    icon: 'clipboard-list',
  },
  {
    href: '/admin/services',
    label: 'Services',
    description: 'Pages de services et FAQ',
    icon: 'flask-conical',
  },
  {
    href: '/admin/research',
    label: 'Recherche',
    description: 'Unités de recherche',
    icon: 'microscope',
  },
  {
    href: '/admin/contacts',
    label: 'Agences & contacts',
    description: 'Sites, téléphones, réseaux',
    icon: 'building',
  },
  {
    href: '/admin/media',
    label: 'Médias',
    description: 'PDF et images téléversés',
    icon: 'file-text',
  },
  {
    href: '/admin/users',
    label: 'Utilisateurs',
    description: "Comptes d'administration",
    icon: 'users',
    adminOnly: true,
  },
];
