import type { PublicSiteSettings } from './types';

/**
 * Réglages utilisés lorsque la base est vide ou injoignable, pour que la
 * section contacts et le pied de page restent affichables.
 *
 * Volontairement isolé de `site.ts`, qui importe le pilote MongoDB : ces
 * valeurs par défaut sont lues par des composants client, qui ne doivent pas
 * entraîner le pilote dans leur bundle.
 */
export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contact: {
    primaryPhone: '',
    secondaryPhone: '',
    whatsappPhone: '',
    email: '',
  },
  contactSocials: [],
  footerSocials: [],
};

/**
 * Image utilisée quand un carrousel se retrouve sans visuel (base non encore
 * peuplée, ou liste vidée depuis l'administration) : le composant de carrousel
 * n'affiche ni titre ni contenu tant qu'aucune image n'est chargée.
 */
export const FALLBACK_HERO_IMAGE = '/images/services/hero.jpg';
