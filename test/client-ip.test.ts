import { describe, expect, it } from 'vitest';
import { clientIp } from '@/lib/client-ip';
import { readProxyHops } from '@/lib/env';

const h = (init: Record<string, string>) => new Headers(init);

describe('clientIp', () => {
  it("prend l'adresse ajoutée par notre proxy, pas celle annoncée par le client", () => {
    expect(clientIp(h({ 'x-forwarded-for': '1.1.1.1, 203.0.113.9' }))).toBe('203.0.113.9');
  });
  it('remonte d’un cran par proxy de confiance supplémentaire', () => {
    expect(clientIp(h({ 'x-forwarded-for': '1.1.1.1, 203.0.113.9, 10.0.0.2' }), 2)).toBe('203.0.113.9');
  });
  it('lit une seule entrée quand le proxy écrase l’en-tête', () => {
    expect(clientIp(h({ 'x-forwarded-for': '203.0.113.9' }))).toBe('203.0.113.9');
  });
  it('se replie sur X-Real-IP, puis sur une clé fixe', () => {
    expect(clientIp(h({ 'x-real-ip': '203.0.113.9' }))).toBe('203.0.113.9');
    expect(clientIp(h({}))).toBe('inconnue');
  });
});

describe('readProxyHops', () => {
  it('vaut 1 par défaut et refuse une valeur absurde', () => {
    expect(readProxyHops({})).toBe(1);
    expect(readProxyHops({ TRUSTED_PROXY_HOPS: '2' })).toBe(2);
    expect(() => readProxyHops({ TRUSTED_PROXY_HOPS: '0' })).toThrow(/TRUSTED_PROXY_HOPS/);
  });
});
