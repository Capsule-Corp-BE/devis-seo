import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OutgoingMail } from '@/lib/mail';

vi.mock('server-only', () => ({}));
const transportSend = vi.fn();
const createTransport = vi.fn(() => ({ sendMail: transportSend }));
vi.mock('nodemailer', () => ({ default: { createTransport } }));

const mail: OutgoingMail = { subject: 'Devis SEO : Marie', text: 'Corps', replyTo: 'marie@example.be' };
const smtpEnv = {
  SMTP_HOST: 'smtp.example.be',
  SMTP_PORT: '465',
  SMTP_SECURE: 'true',
  SMTP_USER: 'devis@example.be',
  SMTP_PASS: 'secret-de-test',
  MAIL_FROM: 'capsule corp <devis@example.be>',
  DEVIS_TO: 'equipe@example.be',
};

async function loadSendMail() {
  vi.resetModules();
  return (await import('@/lib/smtp')).sendMail;
}

beforeEach(() => {
  transportSend.mockReset();
  createTransport.mockClear();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('sendMail', () => {
  it('écrit l’e-mail dans mail-outbox/ en développement sans SMTP', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'devis-'));
    vi.spyOn(process, 'cwd').mockReturnValue(dir);
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('SMTP_HOST', '');
    try {
      await (await loadSendMail())(mail);
      const [file] = await readdir(path.join(dir, 'mail-outbox'));
      const content = await readFile(path.join(dir, 'mail-outbox', file!), 'utf8');
      expect(content).toContain('Sujet : Devis SEO : Marie');
      expect(content).toContain('Répondre à : marie@example.be');
      expect(createTransport).not.toHaveBeenCalled();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('envoie par SMTP vers DEVIS_TO, client en « Répondre à »', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    for (const [k, v] of Object.entries(smtpEnv)) vi.stubEnv(k, v);
    await (await loadSendMail())(mail);
    expect(createTransport).toHaveBeenCalledWith({
      host: 'smtp.example.be',
      port: 465,
      secure: true,
      auth: { user: 'devis@example.be', pass: 'secret-de-test' },
    });
    expect(transportSend).toHaveBeenCalledWith({
      from: 'capsule corp <devis@example.be>',
      to: 'equipe@example.be',
      replyTo: 'marie@example.be',
      subject: 'Devis SEO : Marie',
      text: 'Corps',
    });
  });

  it('échoue en production si la configuration SMTP manque', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SMTP_HOST', '');
    await expect((await loadSendMail())(mail)).rejects.toThrow(/SMTP_HOST/);
    expect(transportSend).not.toHaveBeenCalled();
  });
});
