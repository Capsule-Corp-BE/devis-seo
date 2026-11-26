/**
 * Limite simple en mémoire : suffisante pour une seule instance du serveur.
 * Derrière plusieurs instances (serverless), il faudra un stockage partagé.
 */
export interface RateLimiter {
  take(key: string): boolean;
}

export function createRateLimiter(opts: { max: number; windowMs: number; now?: () => number }): RateLimiter {
  const now = opts.now ?? Date.now;
  const hits = new Map<string, number[]>();
  return {
    take(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((h) => t - h < opts.windowMs);
      if (recent.length >= opts.max) {
        hits.set(key, recent);
        return false;
      }
      recent.push(t);
      hits.set(key, recent);
      if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
      return true;
    },
  };
}
