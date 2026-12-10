import { buildRequestEmail, type OutgoingMail } from './mail';
import { checkNeeds } from './needs';
import type { RateLimiter } from './rate-limit';
import { quoteRequestSchema, type FieldErrors, type FieldName } from './request-schema';

export interface Deps {
  send: (mail: OutgoingMail) => Promise<void>;
  limiter: RateLimiter;
}

export interface HandlerResult {
  status: number;
  body: { ok: boolean; error?: string; fields?: FieldErrors };
}

const invalid = (fields: FieldErrors): HandlerResult => ({
  status: 400,
  body: {
    ok: false,
    error: Object.keys(fields).length ? 'Certaines réponses sont à compléter.' : 'Votre demande est incomplète. Rechargez la page et recommencez.',
    fields,
  },
});

export async function handleQuoteRequest(input: unknown, ip: string, deps: Deps): Promise<HandlerResult> {
  const parsed = quoteRequestSchema.safeParse(input);
  if (!parsed.success) {
    const fields: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const [group, key] = issue.path;
      if ((group === 'contact' || group === 'needs') && typeof key === 'string') fields[key as FieldName] ??= issue.message;
    }
    return invalid(fields);
  }

  // Robot : on fait comme si tout allait bien, sans rien envoyer.
  if (parsed.data.company_url) return { status: 200, body: { ok: true } };

  const missing = checkNeeds(parsed.data.needs);
  if (Object.keys(missing).length) return invalid(missing);

  if (!deps.limiter.take(ip)) {
    return { status: 429, body: { ok: false, error: 'Trop de demandes envoyées. Réessayez dans quelques minutes.' } };
  }

  try {
    await deps.send(buildRequestEmail(parsed.data.contact, parsed.data.needs));
  } catch {
    return {
      status: 502,
      body: { ok: false, error: "Votre demande n'a pas pu être envoyée. Réessayez dans un instant ; si ça persiste, écrivez-nous directement." },
    };
  }
  return { status: 200, body: { ok: true } };
}
