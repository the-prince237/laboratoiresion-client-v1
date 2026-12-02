import { Building, Dna, Gift, List, ListFilter, Newspaper, Package, Phone, PlusCircle, PlusSquare, Scan, SearchX } from 'lucide-react';
import { BiHealth } from 'react-icons/bi';
import { GiDoctorFace } from 'react-icons/gi';
import { resolveIcon } from '@/lib/icons/registry';
import type { BlogNavLink } from '@/lib/content/chrome';

/**
 * `t` est la fonction de traduction du namespace "header"
 * (useTranslations('header') côté client).
 *
 * `blogLinks` provient de MongoDB : il est chargé par le layout serveur puis
 * transmis en props, car l'en-tête est un composant client.
 */
export const getNavigationItems = (t: (key: string) => string, blogLinks: BlogNavLink[] = []) => [
  // {
  //   title: 'Rencontrer Nos Médecins Partenaires',
  //   link: '/partners/prescribers',
  //   Icon: FaUserDoctor,
  // }, TO DO : handle Partners Page
  {
    Icon: List,
    title: t('nav.services'),
    links: [
      {
        title: t('nav.biologicalAnalyses'),
        link: '/services/biological-analyses',
        Icon: Dna,
      },
      {
        title: t('nav.medicalImaging'),
        link: '/services/medical-imaging',
        Icon: Scan,
      },
      {
        title: t('nav.functionalExploration'),
        link: '/services/functional-exploration',
        Icon: SearchX,
      }
    ],
  },
  {
    title: t('nav.patientArea'),
    Icon: BiHealth,
    links: [
      {
        title: t('nav.weeklyAdvice'),
        link: '/blogs/weekly-advice',
        Icon: Package,
      },
      {
        title: t('nav.prepareMyVisit'),
        link: '/our-agencies#agencies-section',
        Icon: ListFilter,
      },
    ],
  },
  {
    title: t('nav.proArea'),
    Icon: PlusSquare,
    links: [
      {
        title: t('nav.becomePartner'),
        link: '#contacts',
        Icon: PlusCircle,
      },
      {
        title: t('nav.samplingManual'),
        link: '/exams',
        Icon: Gift,
      },
      {
        title: t('nav.whatsNewSion'),
        link: '/blogs/quoi-de-neuf-sion',
        Icon: Newspaper,
      }
    ]
  },
  {
    title: t('nav.blog'),
    Icon: Newspaper,
    links: blogLinks.map(({ title, link, icon }) => ({
      title,
      link,
      Icon: resolveIcon(icon),
    }))
  },
  {
    title: t('nav.ourExams'),
    Icon: GiDoctorFace,
    link: "/exams"
  },
  {
    title: t('nav.ourAgencies'),
    Icon: Building,
    link: '/our-agencies'
  },
  {
    title: t('nav.contactUs'),
    Icon: Phone,
    link: '#contacts'
  },
  // {
  //   title: "Notre Histoire",
  //   Icon: Menu,
  //   link: '/about'
  // } TO DO : WORK ON OUR STORY SECTION
];
