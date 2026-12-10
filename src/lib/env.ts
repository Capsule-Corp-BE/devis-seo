import { z } from 'zod';

type Env = Record<string, string | undefined>;

const siteSchema = z.object({
  SITE_URL: z.url({ protocol: /^https?$/ }),
});

const smtpSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  MAIL_FROM: z.string().min(3),
  DEVIS_TO: z.email(),
});

export type SmtpEnv = z.infer<typeof smtpSchema>;

const isProduction = (env: Env) => env.NODE_ENV === 'production';

/** Message qui nomme les variables en cause, sans jamais recopier leur valeur. */
function fail(error: z.ZodError): never {
  const names = [...new Set(error.issues.map((i) => String(i.path[0])))].join(', ');
  throw new Error(`[devis] variables d'environnement absentes ou invalides : ${names}. Voir .env.example.`);
}

/**
 * Adresse publique du site. Obligatoire en production : la page est prérendue au
 * build, une valeur manquante figerait « localhost » dans la balise canonique.
 */
export function readSiteUrl(env: Env = process.env): string {
  if (!env.SITE_URL && !isProduction(env)) return 'http://localhost:3000';
  const parsed = siteSchema.safeParse(env);
  if (!parsed.success) fail(parsed.error);
  return parsed.data.SITE_URL;
}

/**
 * Réglages SMTP. Renvoie null en développement sans SMTP_HOST : les e-mails
 * sont alors écrits dans mail-outbox/.
 */
export function readSmtpEnv(env: Env = process.env): SmtpEnv | null {
  if (!env.SMTP_HOST && !isProduction(env)) return null;
  const parsed = smtpSchema.safeParse(env);
  if (!parsed.success) fail(parsed.error);
  return parsed.data;
}

const hopsSchema = z.object({ TRUSTED_PROXY_HOPS: z.coerce.number().int().min(1).max(10).default(1) });

/** Nombre de reverse proxys de confiance devant le site (1 par défaut : un nginx ou équivalent). */
export function readProxyHops(env: Env = process.env): number {
  const parsed = hopsSchema.safeParse(env);
  if (!parsed.success) fail(parsed.error);
  return parsed.data.TRUSTED_PROXY_HOPS;
}

/** Appelé au démarrage du serveur : en production, une configuration incomplète l'empêche de démarrer. */
export function assertServerEnv(env: Env = process.env): void {
  readSiteUrl(env);
  readSmtpEnv(env);
  readProxyHops(env);
}
