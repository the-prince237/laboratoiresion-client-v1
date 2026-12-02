import type { AgencyDoc } from '@/lib/db/types';

/**
 * Agences telles qu'elles figuraient en dur dans `our-agencies/page.tsx`
 * (adresses françaises) et dans `messages/en/agencies.json` (adresses anglaises).
 * Après migration, elles se gèrent dans /admin/contacts.
 */

type SeedAgency = Omit<AgencyDoc, '_id' | 'createdAt' | 'updatedAt'>;

const BIOLOGY = { fr: 'Analyses Biologiques', en: 'Biological Analyses' };
const IMAGING = { fr: 'Imagerie Médicale', en: 'Medical Imaging' };
const ULTRASOUND = { fr: 'Échographie', en: 'Ultrasound' };
const FUNCTIONAL = { fr: 'Explorations Fonctionnelles', en: 'Functional Exploration' };

const EMAIL = 'contact@laboratoiresion.org';

export const seedAgencies: SeedAgency[] = [
  {
    slug: 'yao-melen',
    city: 'Yaoundé',
    name: 'Laboratoire SION – Melen',
    address: {
      fr: 'En face de la GP Melen, Immeuble Palais des Verres, 4e étage, Yaoundé',
      en: 'Opposite GP Melen, Palais des Verres Building, 4th floor, Yaoundé',
    },
    phones: ['+237 658 557 918', '+237 682 233 250'],
    email: EMAIL,
    services: [BIOLOGY, ULTRASOUND],
    badges: [{ fr: 'Imagerie Disponible', en: 'Imaging Available' }],
    coordinates: { lat: 3.8483, lng: 11.4971 },
    order: 0,
    isActive: true,
  },
  {
    slug: 'yao-mvogmbi',
    city: 'Yaoundé',
    name: 'Laboratoire SION – Mvog-Mbi',
    address: {
      fr: 'Mvog-Mbi, Immeuble Afriland First Bank, Yaoundé',
      en: 'Mvog-Mbi, Afriland First Bank Building, Yaoundé',
    },
    phones: ['+237 657 203 842', '+237 676 734 261'],
    email: EMAIL,
    services: [BIOLOGY, IMAGING, FUNCTIONAL],
    badges: [{ fr: 'Plateau Technique Complet', en: 'Full Technical Platform' }],
    coordinates: { lat: 3.8619, lng: 11.5186 },
    order: 1,
    isActive: true,
  },
  {
    slug: 'yao-ngousso',
    city: 'Yaoundé',
    name: 'Laboratoire SION – Ngousso',
    address: {
      fr: 'Fabrique Ngousso, Immeuble RENAPROV, Yaoundé',
      en: 'Fabrique Ngousso, RENAPROV Building, Yaoundé',
    },
    phones: ['+237 658 787 905', '+237 672 671 192'],
    email: EMAIL,
    services: [BIOLOGY, IMAGING],
    badges: [],
    coordinates: { lat: 3.8931, lng: 11.5254 },
    order: 2,
    isActive: true,
  },
  {
    slug: 'dla-village',
    city: 'Douala',
    name: 'Laboratoire SION – Village',
    address: {
      fr: 'Village, au-dessus de la Pharmacie Le Temps, Douala',
      en: 'Village, above Le Temps Pharmacy, Douala',
    },
    phones: ['+237 690 760 381', '+237 651 358 274'],
    email: EMAIL,
    services: [BIOLOGY, IMAGING],
    badges: [],
    coordinates: { lat: 4.0622, lng: 9.7085 },
    order: 3,
    isActive: true,
  },
  {
    slug: 'dla-bessengue',
    city: 'Douala',
    name: 'Laboratoire SION – Bessengue',
    address: {
      fr: 'Bessengue, Feu Rouge, à côté d’Afriland First Bank, Douala',
      en: 'Bessengue, Feu Rouge, next to Afriland First Bank, Douala',
    },
    phones: ['+237 697 466 151', '+237 671 908 920'],
    email: EMAIL,
    services: [BIOLOGY, IMAGING],
    badges: [{ fr: 'Service 24h/24 – 7j/7', en: '24/7 Service' }],
    coordinates: { lat: 4.0469, lng: 9.7264 },
    order: 4,
    isActive: true,
  },
  {
    slug: 'dla-bonaberi',
    city: 'Douala',
    name: 'Laboratoire SION – Bonabéri',
    address: {
      fr: 'Bonassama, Mobile Bonabéri (SODIPROVET SARL), Douala',
      en: 'Bonassama, Mobile Bonabéri (SODIPROVET SARL), Douala',
    },
    phones: ['+237 678 432 934', '+237 659 786 448'],
    email: EMAIL,
    services: [BIOLOGY],
    badges: [],
    coordinates: { lat: 4.0906, lng: 9.6432 },
    order: 5,
    isActive: true,
  },
  {
    slug: 'dla-beedi',
    city: 'Douala',
    name: 'Laboratoire SION – Beedi',
    address: {
      fr: 'En face de la Boulangerie Malangue, Douala',
      en: 'Opposite Malangue Bakery, Douala',
    },
    phones: ['+237 670 522 162', '+237 659 158 673'],
    email: EMAIL,
    services: [BIOLOGY],
    badges: [],
    coordinates: { lat: 4.0348, lng: 9.7512 },
    order: 6,
    isActive: true,
  },
  {
    slug: 'baf-biao',
    city: 'Bafoussam',
    name: 'Laboratoire SION – Biao',
    address: {
      fr: 'Rond-point Biao, Bafoussam',
      en: 'Biao Roundabout, Bafoussam',
    },
    phones: ['+237 698 823 897'],
    email: EMAIL,
    services: [BIOLOGY, IMAGING],
    badges: [{ fr: 'Plateau Technique Moderne', en: 'Modern Technical Platform' }],
    coordinates: { lat: 5.4786, lng: 10.4173 },
    order: 7,
    isActive: true,
  },
];
