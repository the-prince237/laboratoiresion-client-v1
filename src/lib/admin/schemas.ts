import { z } from 'zod';

/** Identifiants d'URL du site : minuscules, chiffres, tirets et tirets bas. */
export const slugSchema = z
  .string()
  .trim()
  .min(1, 'Obligatoire')
  .max(120, '120 caractères maximum')
  .regex(
    /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/,
    'Minuscules, chiffres, tirets et tirets bas uniquement (ex: quoi-de-neuf-sion)',
  );

export const localizedTextSchema = z.object({
  fr: z.string().trim(),
  en: z.string().trim(),
});

/** Variante exigeant au moins le français, langue de référence du site. */
export const requiredLocalizedTextSchema = z.object({
  fr: z.string().trim().min(1, 'Le texte français est obligatoire'),
  en: z.string().trim(),
});

export const localizedNumberSchema = z.object({
  fr: z.coerce.number().int().min(0),
  en: z.coerce.number().int().min(0),
});

const orderSchema = z.coerce.number().int().min(0).max(9999);
const iconSchema = z.string().trim().min(1, 'Choisissez une icône');

/** Chemin de média : URL absolue, fichier GridFS (/api/files/…) ou fichier de /public. */
export const mediaPathSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^(https?:\/\/|\/)/.test(value),
    'Indiquez une URL (https://…) ou un chemin commençant par /',
  );

/* -------------------------------------------------------------------------- */
/*                                    Blog                                    */
/* -------------------------------------------------------------------------- */

export const blogSectionSourceSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('manual') }),
  z.object({
    type: z.literal('latest'),
    fromTag: slugSchema,
    limit: z.coerce.number().int().min(1).max(50),
  }),
]);

export const blogSectionSchema = z.object({
  tag: slugSchema,
  label: requiredLocalizedTextSchema,
  icon: iconSchema,
  order: orderSchema,
  isActive: z.boolean(),
  source: blogSectionSourceSchema,
});

export const blogArticleSchema = z.object({
  sectionTag: slugSchema,
  tag: slugSchema,
  title: requiredLocalizedTextSchema,
  resume: localizedTextSchema,
  timeToRead: localizedTextSchema,
  pdfPath: z.object({ fr: mediaPathSchema, en: mediaPathSchema }),
  pages: localizedNumberSchema,
  image: mediaPathSchema,
  number: z.coerce.number().int().min(0),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format attendu : AAAA-MM-JJ'),
  isPublished: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/*                                  Examens                                   */
/* -------------------------------------------------------------------------- */

export const examColumnSchema = z.object({
  tag: z
    .string()
    .trim()
    .min(1, 'Obligatoire')
    .regex(/^[a-z0-9_]+$/, 'Minuscules, chiffres et tirets bas uniquement'),
  label: requiredLocalizedTextSchema,
  localized: z.boolean(),
});

export const examCategorySchema = z.object({
  tag: slugSchema,
  label: requiredLocalizedTextSchema,
  description: localizedTextSchema,
  columns: z.array(examColumnSchema).min(1, 'Au moins une colonne'),
  rows: z.array(z.record(z.string(), localizedTextSchema)),
  order: orderSchema,
  isActive: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/*                                  Services                                  */
/* -------------------------------------------------------------------------- */

export const serviceItemSchema = z.object({
  title: requiredLocalizedTextSchema,
  description: localizedTextSchema,
  image: mediaPathSchema,
  link: z.string().trim(),
});

export const serviceFaqSchema = z.object({
  question: requiredLocalizedTextSchema,
  answer: localizedTextSchema,
  icon: iconSchema,
});

export const serviceSchema = z.object({
  tag: slugSchema,
  title: requiredLocalizedTextSchema,
  description: localizedTextSchema,
  images: z.array(mediaPathSchema),
  content: z.object({
    title: localizedTextSchema,
    description: localizedTextSchema,
    items: z.array(serviceItemSchema),
    faq: z.array(serviceFaqSchema),
  }),
  order: orderSchema,
  isActive: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/*                                  Recherche                                 */
/* -------------------------------------------------------------------------- */

export const researchUnitSchema = z.object({
  urlSlug: slugSchema,
  title: requiredLocalizedTextSchema,
  short: localizedTextSchema,
  description: localizedTextSchema,
  image: mediaPathSchema,
  imageAlt: localizedTextSchema,
  icon: iconSchema,
  order: orderSchema,
  isActive: z.boolean(),
});

/* -------------------------------------------------------------------------- */
/*                         Agences & infos de contact                         */
/* -------------------------------------------------------------------------- */

export const agencySchema = z.object({
  slug: slugSchema,
  city: z.string().trim().min(1, 'Obligatoire'),
  name: z.string().trim().min(1, 'Obligatoire'),
  address: requiredLocalizedTextSchema,
  phones: z.array(z.string().trim().min(1)),
  email: z.union([z.literal(''), z.string().trim().email('Adresse e-mail invalide')]),
  services: z.array(localizedTextSchema),
  badges: z.array(localizedTextSchema),
  coordinates: z
    .object({
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
    })
    .nullable(),
  order: orderSchema,
  isActive: z.boolean(),
});

export const socialLinkSchema = z.object({
  key: z.string().trim().min(1, 'Obligatoire'),
  name: z.string().trim().min(1, 'Obligatoire'),
  url: z.string().trim().min(1, 'Obligatoire'),
  icon: iconSchema,
  description: localizedTextSchema,
  gradient: z.string().trim(),
  shadowColor: z.string().trim(),
  showInContacts: z.boolean(),
  showInFooter: z.boolean(),
  order: orderSchema,
});

export const siteSettingsSchema = z.object({
  contact: z.object({
    primaryPhone: z.string().trim(),
    secondaryPhone: z.string().trim(),
    whatsappPhone: z.string().trim(),
    email: z.union([z.literal(''), z.string().trim().email('Adresse e-mail invalide')]),
  }),
  socials: z.array(socialLinkSchema),
});

/* -------------------------------------------------------------------------- */
/*                                Utilisateurs                                */
/* -------------------------------------------------------------------------- */

export const adminRoleSchema = z.enum(['admin', 'editor']);

/** Transforme les erreurs Zod en messages par champ, lisibles dans les formulaires. */
export function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_';
    errors[path] = [...(errors[path] ?? []), issue.message];
  }
  return errors;
}

/** Première erreur de validation, affichée en tête de formulaire. */
export function firstIssueMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Données invalides.';
  const path = issue.path.join('.');
  return path ? `${path} : ${issue.message}` : issue.message;
}
