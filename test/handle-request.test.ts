import { describe, expect, it, vi } from 'vitest';
import { handleQuoteRequest, type Deps } from '@/lib/handle-request';
import { createRateLimiter } from '@/lib/rate-limit';
import { buildRequestEmail } from '@/lib/mail';
import { validBody, validNeeds } from './fixtures';

function deps(over: Partial<Deps> = {}): Deps {
  return { send: vi.fn().mockResolvedValue(undefined), limiter: createRateLimiter({ max: 5, windowMs: 60_000 }), ...over };
}

describe('handleQuoteRequest', () => {
  it('envoie le besoin structuré par e-mail et répond 200', async () => {
    const d = deps();
    const body = validBody();
    const res = await handleQuoteRequest(body, '1.2.3.4', d);
    expect(res.status).toBe(200);
    expect(d.send).toHaveBeenCalledTimes(1);
    const mail = vi.mocked(d.send).mock.calls[0]![0];
    expect(mail.replyTo).toBe('marie@example.be');
    expect(mail.subject).toBe('Demande SEO : Marie Dupont (Chauffage Dupont) – Artisan du bâtiment, Ma ville et alentours');
    expect(mail.text).toContain('Zone : Ma ville et alentours : Liège, Seraing');
    expect(mail.text).toContain('Intéressé par la publicité Google');
    expect(mail.text).toContain('Marie Dupont');
  });

  it('refuse un e-mail invalide et dit quel champ corriger', async () => {
    const body = validBody();
    body.contact.email = 'pas-un-email';
    const res = await handleQuoteRequest(body, '1.2.3.4', deps());
    expect(res.status).toBe(400);
    expect(res.body.fields?.email).toBeTruthy();
  });

  it('exige le consentement', async () => {
    const body = { ...validBody(), contact: { ...validBody().contact, consent: false } };
    const res = await handleQuoteRequest(body, '1.2.3.4', deps());
    expect(res.status).toBe(400);
    expect(res.body.fields?.consent).toBeTruthy();
  });

  it('refuse une réponse hors des choix proposés', async () => {
    const body = { ...validBody(), needs: { ...validNeeds(), zone: 'lune' } };
    const res = await handleQuoteRequest(body, '1.2.3.4', deps());
    expect(res.status).toBe(400);
    expect(res.body.fields?.zone).toBeTruthy();
  });

  it('refuse un besoin incomplet et nomme les réponses manquantes, sans rien envoyer', async () => {
    const d = deps();
    const { sector: _s, ...needs } = validNeeds();
    const res = await handleQuoteRequest({ ...validBody(), needs: { ...needs, keywordIdeas: '' } }, '1.2.3.4', d);
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields ?? {})).toEqual(['sector', 'keywordIdeas']);
    expect(d.send).not.toHaveBeenCalled();
  });

  it("ignore en silence un robot qui remplit le champ caché, sans envoyer d'e-mail", async () => {
    const d = deps();
    const res = await handleQuoteRequest({ ...validBody(), company_url: 'http://spam.example' }, '1.2.3.4', d);
    expect(res.status).toBe(200);
    expect(d.send).not.toHaveBeenCalled();
  });

  it('limite le nombre de demandes par adresse IP', async () => {
    const d = deps({ limiter: createRateLimiter({ max: 2, windowMs: 60_000 }) });
    await handleQuoteRequest(validBody(), '9.9.9.9', d);
    await handleQuoteRequest(validBody(), '9.9.9.9', d);
    const res = await handleQuoteRequest(validBody(), '9.9.9.9', d);
    expect(res.status).toBe(429);
    expect(d.send).toHaveBeenCalledTimes(2);
  });

  it("répond 502 avec un message clair si l'envoi échoue", async () => {
    const d = deps({ send: vi.fn().mockRejectedValue(new Error('SMTP down')) });
    const res = await handleQuoteRequest(validBody(), '1.2.3.4', d);
    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/Réessayez/);
  });
});

describe('createRateLimiter', () => {
  it('libère une adresse après la fenêtre', () => {
    let t = 0;
    const l = createRateLimiter({ max: 1, windowMs: 1000, now: () => t });
    expect(l.take('a')).toBe(true);
    expect(l.take('a')).toBe(false);
    t = 1001;
    expect(l.take('a')).toBe(true);
  });
});

describe('buildRequestEmail', () => {
  it('ne laisse passer aucun retour à la ligne dans le sujet', () => {
    const mail = buildRequestEmail(
      { name: 'A\r\nBcc: x@y.z', email: 'a@b.be', consent: true },
      validNeeds(),
    );
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });
});
