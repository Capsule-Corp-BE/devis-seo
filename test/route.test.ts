import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { defaultSelection } from '@/lib/pricing';

const sendMail = vi.fn();
vi.mock('@/lib/smtp', () => ({ sendMail }));

const { POST } = await import('@/app/api/demande/route');

const validBody = () => ({
  contact: { name: 'Marie Dupont', email: 'marie@example.be', consent: true },
  selection: defaultSelection(),
  company_url: '',
});

let ipCounter = 0;
/** Une IP différente par requête : la limite de la route est partagée entre les tests. */
function post(body: string, ip = `10.0.0.${++ipCounter}`) {
  return POST(new NextRequest('http://localhost/api/demande', { method: 'POST', body, headers: { 'x-forwarded-for': ip } }));
}

beforeEach(() => {
  sendMail.mockReset();
  sendMail.mockResolvedValue(undefined);
});

describe('POST /api/demande', () => {
  it('envoie la demande et répond 200', async () => {
    const res = await post(JSON.stringify(validBody()));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0]![0].replyTo).toBe('marie@example.be');
  });

  it('refuse un corps trop long (413) sans rien envoyer', async () => {
    const body = JSON.stringify({ ...validBody(), contact: { ...validBody().contact, message: 'x'.repeat(16_001) } });
    const res = await post(body);
    expect(res.status).toBe(413);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('refuse un JSON illisible (400)', async () => {
    const res = await post('{pas du json');
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/illisible/);
  });

  it('renvoie les erreurs de champ (400)', async () => {
    const res = await post(JSON.stringify({ ...validBody(), contact: { ...validBody().contact, email: 'faux' } }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields.email).toBeTruthy();
  });

  it("répond 502 sans détail technique quand l'envoi échoue", async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    sendMail.mockRejectedValue(new Error('535 authentication failed'));
    const res = await post(JSON.stringify(validBody()));
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toMatch(/535|authentication/);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });

  it('limite à 5 demandes par adresse IP', async () => {
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(JSON.stringify(validBody()), '192.0.2.7')).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it("ne se laisse pas contourner en changeant l'IP annoncée en tête de X-Forwarded-For", async () => {
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(JSON.stringify(validBody()), `198.51.100.${i}, 192.0.2.99`)).status);
    expect(statuses.at(-1)).toBe(429);
  });
});
