import { describe, expect, it } from 'vitest';
import { assertServerEnv, readSiteUrl, readSmtpEnv } from '@/lib/env';

const smtp = {
  SMTP_HOST: 'smtp.example.be',
  SMTP_USER: 'devis@example.be',
  SMTP_PASS: 'secret-de-test',
  MAIL_FROM: 'capsule corp <devis@example.be>',
  DEVIS_TO: 'equipe@example.be',
};
const prod = { NODE_ENV: 'production', SITE_URL: 'https://devis.example.be', ...smtp };

describe('readSiteUrl', () => {
  it('retombe sur localhost en développement', () => {
    expect(readSiteUrl({ NODE_ENV: 'development' })).toBe('http://localhost:3000');
  });
  it('exige SITE_URL en production', () => {
    expect(() => readSiteUrl({ NODE_ENV: 'production' })).toThrow(/SITE_URL/);
  });
  it('refuse une adresse invalide', () => {
    expect(() => readSiteUrl({ NODE_ENV: 'production', SITE_URL: 'devis.example.be' })).toThrow(/SITE_URL/);
  });
});

describe('readSmtpEnv', () => {
  it('renvoie null en développement sans SMTP_HOST (e-mails écrits sur disque)', () => {
    expect(readSmtpEnv({ NODE_ENV: 'development' })).toBeNull();
  });
  it('applique les valeurs par défaut du port et du chiffrement', () => {
    expect(readSmtpEnv(prod)).toMatchObject({ SMTP_PORT: 587, SMTP_SECURE: 'false' });
  });
  it('nomme les variables manquantes sans recopier les valeurs', () => {
    const { SMTP_PASS: _pass, DEVIS_TO: _to, ...rest } = prod;
    const run = () => readSmtpEnv({ ...rest, SMTP_HOST: 'smtp.example.be' });
    expect(run).toThrow(/SMTP_PASS, DEVIS_TO/);
    expect(run).not.toThrow(/smtp\.example\.be/);
  });
});

describe('assertServerEnv', () => {
  it('accepte une configuration de production complète', () => {
    expect(() => assertServerEnv(prod)).not.toThrow();
  });
  it('bloque le démarrage en production sans SMTP', () => {
    expect(() => assertServerEnv({ NODE_ENV: 'production', SITE_URL: 'https://devis.example.be' })).toThrow(/SMTP_HOST/);
  });
});
