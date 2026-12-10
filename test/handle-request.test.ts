import { describe, expect, it, vi } from 'vitest';
import { handleQuoteRequest, type Deps } from '@/lib/handle-request';
import { createRateLimiter } from '@/lib/rate-limit';
import { defaultSelection } from '@/lib/pricing';
import { buildRequestEmail } from '@/lib/mail';

const validBody = () => ({
  contact: {
    name: 'Marie Dupont',
    company: 'Plomberie Dupont',
    email: 'marie@example.be',
    phone: '+32 4 123 45 67',
    website: 'plomberie-dupont.be',
    message: 'Nous voulons plus d’appels à Liège.',
    consent: true,
  },
  selection: { ...defaultSelection(), pack: 'growth', keywords: 100, sea: true },
  company_url: '',
});

function deps(over: Partial<Deps> = {}): Deps {
  return { send: vi.fn().mockResolvedValue(undefined), limiter: createRateLimiter({ max: 5, windowMs: 60_000 }), now: () => 0, ...over };
}

describe('handleQuoteRequest', () => {
  it('envoie un e-mail chiffré par le serveur et répond 200', async () => {
    const d = deps();
    const body = validBody();
    const res = await handleQuoteRequest(body, '1.2.3.4', d);
    expect(res.status).toBe(200);
    expect(d.send).toHaveBeenCalledTimes(1);
    const mail = vi.mocked(d.send).mock.calls[0]![0];
    expect(mail.replyTo).toBe('marie@example.be');
    expect(mail.subject).toContain('Pack Croissance');
    expect(mail.text).toContain('Mots-clés suivis : 100');
    expect(mail.text).toContain('publicité Google');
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

  it('refuse une formule inconnue', async () => {
    const body = { ...validBody(), selection: { ...validBody().selection, pack: 'gratuit' } };
    const res = await handleQuoteRequest(body, '1.2.3.4', deps());
    expect(res.status).toBe(400);
  });

  it("exige de savoir qui a réalisé le site", async () => {
    const { origin: _origin, ...selection } = validBody().selection;
    const res = await handleQuoteRequest({ ...validBody(), selection }, '1.2.3.4', deps());
    expect(res.status).toBe(400);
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
      { ...defaultSelection() },
    );
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });
});
