import { z } from 'zod';
import { needsSchema, type NeedsField } from './needs';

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
  message: z.string().trim().max(2000, '2 000 caractères au maximum.').optional(),
  consent: z.literal(true, { error: 'Cochez cette case pour que nous puissions vous répondre.' }),
});

export const quoteRequestSchema = z.object({
  contact: contactSchema,
  needs: needsSchema,
  /** Champ caché : un humain ne le remplit jamais. */
  company_url: z.string().optional(),
});

export type Contact = z.infer<typeof contactSchema>;
export type ContactField = keyof Contact;
/** Les noms de champs du contact et du besoin sont distincts : une seule clé suffit pour situer une erreur. */
export type FieldName = ContactField | NeedsField;
export type FieldErrors = Partial<Record<FieldName, string>>;
