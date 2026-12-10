import { assertServerEnv } from '@/lib/env';

/** Vérifie la configuration au démarrage plutôt qu'à la première demande d'un client. */
export function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') assertServerEnv();
}
