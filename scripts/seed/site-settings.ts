import type { SiteSettingsDoc } from '@/lib/db/types';

/**
 * Coordonnées et réseaux sociaux tels qu'ils figuraient en dur dans
 * `home/contacts.tsx` et `common/footer/index.tsx`, avec les accroches
 * reprises de `messages/{fr,en}/home.json` (home.contacts.platforms).
 * Après migration, ils se gèrent dans /admin/contacts.
 */

type SeedSiteSettings = Omit<SiteSettingsDoc, '_id' | 'createdAt' | 'updatedAt'>;

export const seedSiteSettings: SeedSiteSettings = {
  key: 'site',
  contact: {
    primaryPhone: '+237 691 464 709',
    secondaryPhone: '+237 693 056 263',
    whatsappPhone: '+237 691 464 709',
    email: 'contact@laboratoiresion.org',
  },
  socials: [
    {
      key: 'facebook',
      name: 'Facebook',
      url: 'https://www.facebook.com/profile.php?id=61595454561568&sfnsn=wa&mibextid=RUbZ1f',
      icon: 'facebook',
      description: { fr: 'Réseau social', en: 'Social Network' },
      gradient: 'from-blue-600 to-blue-500',
      shadowColor: 'rgba(59, 130, 246, 0.5)',
      showInContacts: true,
      showInFooter: true,
      order: 0,
    },
    {
      key: 'tiktok',
      name: 'TikTok',
      url: 'https://tiktok.com/laboratoiresion',
      icon: 'tiktok',
      description: { fr: 'Vidéos courtes', en: 'Short Videos' },
      gradient: 'from-pink-500 to-cyan-500',
      shadowColor: 'rgba(236, 72, 153, 0.5)',
      showInContacts: true,
      showInFooter: true,
      order: 1,
    },
    {
      key: 'linkedin',
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/company/laboratoire-sion-sarl/',
      icon: 'linkedin',
      description: { fr: 'Réseau professionnel', en: 'Professional Network' },
      gradient: 'from-blue-700 to-blue-500',
      shadowColor: 'rgba(29, 78, 216, 0.5)',
      showInContacts: true,
      showInFooter: true,
      order: 2,
    },
    {
      key: 'youtube',
      name: 'Youtube',
      url: '#',
      icon: 'youtube',
      description: { fr: 'Nos vidéos', en: 'Our Videos' },
      gradient: 'from-red-600 to-red-500',
      shadowColor: 'rgba(220, 38, 38, 0.5)',
      // Figurait au pied de page uniquement, et sans lien défini.
      showInContacts: false,
      showInFooter: true,
      order: 3,
    },
    {
      key: 'email',
      name: 'Email',
      url: 'mailto:contact@laboratoiresion.org',
      icon: 'message-square',
      description: { fr: 'Contactez-nous', en: 'Contact Us' },
      gradient: 'from-gray-700 to-gray-500',
      shadowColor: 'rgba(107, 114, 128, 0.5)',
      showInContacts: true,
      showInFooter: false,
      order: 4,
    },
  ],
};
