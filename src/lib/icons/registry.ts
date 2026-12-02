import {
  ArrowLeftRight,
  FacebookIcon,
  Beaker,
  Bell,
  Biohazard,
  Bug,
  Building,
  Calendar,
  ClipboardList,
  Clock,
  Dna,
  DnaOff,
  Droplets,
  FileText,
  FlaskConical,
  Gift,
  Heart,
  HeartPulse,
  Info,
  Lightbulb,
  LinkedinIcon,
  List,
  ListFilter,
  type LucideProps,
  Megaphone,
  MessageSquare,
  Microscope,
  Newspaper,
  Package,
  Phone,
  PlusCircle,
  Scan,
  SearchX,
  Shield,
  Stethoscope,
  Syringe,
  TestTube,
  Thermometer,
  Users,
  YoutubeIcon,
} from 'lucide-react';
import { BiClinic, BiQuestionMark } from 'react-icons/bi';
import { BsWhatsapp } from 'react-icons/bs';
import { GiDoctorFace, GiGuards, GiHealthCapsule, GiLetterBomb, GiMicroscope } from 'react-icons/gi';
import TiktokIcon from '@/components/common/icons/TiktokIcon';

/**
 * Les documents MongoDB référencent une icône par son nom, pas par son composant
 * (un composant React n'est pas sérialisable et ne peut pas être stocké).
 * Ce registre fait la correspondance nom → composant, côté serveur comme client.
 */

export type IconComponent = React.ComponentType<
  Pick<LucideProps, 'className' | 'size' | 'color'>
>;

export const ICON_REGISTRY: Record<string, IconComponent> = {
  // Questions / éditorial
  'question-mark': BiQuestionMark,
  guards: GiGuards,
  letter: GiLetterBomb,
  newspaper: Newspaper,
  megaphone: Megaphone,
  lightbulb: Lightbulb,
  info: Info,
  bell: Bell,
  'clipboard-list': ClipboardList,
  'file-text': FileText,
  calendar: Calendar,
  clock: Clock,
  'message-square': MessageSquare,
  'arrow-left-right': ArrowLeftRight,
  package: Package,
  gift: Gift,
  list: List,
  'list-filter': ListFilter,

  // Biologie / laboratoire.
  // Les packs `react-icons` ne sont pas élagués par Turbopack : chacun ajoute
  // plusieurs centaines de kilooctets à toutes les pages. On s'en tient donc
  // à lucide ici, sauf pour les icônes déjà présentes ailleurs dans le site.
  bacteria: Biohazard,
  virus: Bug,
  dna: Dna,
  'dna-off': DnaOff,
  microscope: Microscope,
  'microscope-alt': GiMicroscope,
  'flask-conical': FlaskConical,
  beaker: Beaker,
  'test-tube': TestTube,
  syringe: Syringe,
  droplets: Droplets,
  thermometer: Thermometer,

  // Médecine / santé
  clinic: BiClinic,
  'health-capsule': GiHealthCapsule,
  'doctor-face': GiDoctorFace,
  stethoscope: Stethoscope,
  'heart-pulse': HeartPulse,
  heart: Heart,
  scan: Scan,
  'search-x': SearchX,
  shield: Shield,
  users: Users,
  building: Building,
  phone: Phone,
  'plus-circle': PlusCircle,

  // Réseaux sociaux. On s'en tient à lucide et à l'icône TikTok maison :
  // le pack `react-icons/si` pèse une dizaine de mégaoctets et se laisse mal
  // élaguer, ce qui alourdissait tous les bundles du site.
  facebook: FacebookIcon,
  tiktok: TiktokIcon,
  linkedin: LinkedinIcon,
  youtube: YoutubeIcon,
  whatsapp: BsWhatsapp,
};

export const DEFAULT_ICON_NAME = 'info';

/** Tous les noms d'icônes disponibles, triés — alimente le sélecteur de l'admin. */
export const ICON_NAMES: string[] = Object.keys(ICON_REGISTRY).sort();

/** Renvoie le composant d'icône correspondant au nom, ou l'icône par défaut. */
export function resolveIcon(name?: string | null): IconComponent {
  if (name && ICON_REGISTRY[name]) return ICON_REGISTRY[name];
  return ICON_REGISTRY[DEFAULT_ICON_NAME];
}

export function isKnownIcon(name?: string | null): boolean {
  return Boolean(name && ICON_REGISTRY[name]);
}
