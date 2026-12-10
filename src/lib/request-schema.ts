import { z } from 'zod';
import { EXTRA_CONTENT_MAX, FREQUENCIES, KEYWORD_MAX, OPTION_IDS, ORIGINS, PACK_IDS, SITE_KINDS, ZONES } from './pricing';

const singleLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères au maximum.`)
    .refine((v) => !/[\r\n]/.test(v), 'Une seule ligne, sans retour à la ligne.');

export const contactSchema = z.object({
  name: singleLine(120).min(2, 'Indiquez votre nom.'),
  company: singleLine(120).optional(),
  email: z.string().trim().max(200).email('Cette adresse e-mail ne semble pas valide. Exemple : nom@entreprise.be'),
  phone: singleLine(40)
    .refine((v) => v === '' || /^[+\d][\d\s./()-]{5,}$/.test(v), 'Ce numéro ne semble pas valide. Exemple : +32 4 123 45 67')
    .optional(),
  website: singleLine(200).optional(),
  message: z.string().trim().max(2000, '2 000 caractères au maximum.').optional(),
  consent: z.literal(true, { error: 'Cochez cette case pour que nous puissions vous répondre.' }),
});

export const selectionSchema = z.object({
  site: z.enum(SITE_KINDS),
  origin: z.enum(ORIGINS),
  zone: z.enum(ZONES),
  pack: z.enum(PACK_IDS),
  keywords: z.number().int().min(0).max(KEYWORD_MAX),
  extraContents: z.number().int().min(0).max(EXTRA_CONTENT_MAX),
  frequency: z.enum(FREQUENCIES),
  options: z.array(z.enum(OPTION_IDS)).max(OPTION_IDS.length),
  sea: z.boolean(),
});

export const quoteRequestSchema = z.object({
  contact: contactSchema,
  selection: selectionSchema,
  /** Champ caché : un humain ne le remplit jamais. */
  company_url: z.string().optional(),
});

export type Contact = z.infer<typeof contactSchema>;
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type ContactField = keyof Contact;
