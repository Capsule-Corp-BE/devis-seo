# devis-seo

Site public de capsule corp qui explique le référencement (SEO, GEO, publicité Google) et permet au client de composer son devis, puis de nous l'envoyer.

## Démarrer

```bash
pnpm install
cp .env.example .env   # puis remplir les valeurs
pnpm dev               # http://localhost:3000
```

Sans `SMTP_HOST` en développement, les demandes sont écrites dans `mail-outbox/` au lieu d'être envoyées.

## Commandes

```bash
pnpm test        # Vitest : calcul du devis, validation, envoi, anti-spam
pnpm typecheck
pnpm lint
pnpm build && pnpm start
```

## Où changer quoi

- **Prix, formules, options** : `src/lib/pricing.ts`, seul endroit où vivent les prix. La page les affiche, l'API les recalcule à la réception : l'e-mail ne dépend jamais des montants envoyés par le navigateur.
- **Textes de la page** : `src/app/page.tsx`.
- **Formulaire** : `src/components/request-form.tsx` ; règles de validation dans `src/lib/request-schema.ts`.
- **Style** : `src/app/globals.css`, charte de capsulecorp.be (fond #EDEDED, encre #1C1E1E, bleu #BADEDF, orange #F9893D, Roboto et JetBrains Mono).
- **Animations** : `data-reveal="skew | fade | wipe | tl | hl"` sur un élément ; `src/components/scroll-build.tsx` le fait apparaître au défilement. Sans JavaScript ou avec « réduire les animations », tout est visible d'emblée.

## Envoi des demandes

`POST /api/demande` valide la demande (zod), ignore les robots (champ caché `company_url`), limite à 5 demandes par adresse IP toutes les 10 minutes, puis envoie un e-mail texte à `DEVIS_TO`, avec l'adresse du client en « Répondre à ».

La limite par IP est gardée en mémoire : elle suffit pour un seul serveur. Sur un hébergement à plusieurs instances (serverless), il faudra un stockage partagé.

## Mise en ligne

À faire avant d'ouvrir le site au public :

1. Choisir l'hébergement et le sous-domaine (par exemple `devis.capsulecorp.be`) et renseigner `SITE_URL`.
2. Créer la boîte d'envoi SMTP et renseigner `SMTP_*`, `MAIL_FROM`, `DEVIS_TO`.
3. Faire relire les prix et les textes (engagement, FAQ) par la direction.
4. Ajouter un lien vers la politique de confidentialité de capsule corp sous le formulaire.
