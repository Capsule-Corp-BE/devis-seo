# devis-seo

Site public de capsule corp qui explique le référencement (SEO, GEO, publicité Google) et permet au client de décrire son besoin dans un formulaire en étapes. Nous lui renvoyons un devis personnalisé : aucun prix n'est affiché sur le site.

## Démarrer

```bash
pnpm install
cp .env.example .env   # puis remplir les valeurs
pnpm dev               # http://localhost:3000
```

Sans `SMTP_HOST` en développement, les demandes sont écrites dans `mail-outbox/` au lieu d'être envoyées.

## Commandes

```bash
pnpm test        # Vitest : règles du questionnaire, validation, e-mail, envoi, anti-spam
pnpm test:e2e    # Playwright : parcours complet du formulaire (réutilise `pnpm dev` s'il tourne)
pnpm typecheck
pnpm lint
pnpm build && pnpm start
```

## Où changer quoi

- **Questions, choix, étapes et règles** : `src/lib/needs.ts`, seul endroit où vit le questionnaire : choix proposés, questions conditionnelles et champs obligatoires (`checkNeeds`), découpage en étapes (`STEPS`), texte envoyé à l'équipe (`needsText`) et points d'attention (`needsAlerts`). Le formulaire et l'API appliquent les mêmes règles.
- **Affichage du formulaire** : `src/components/needs-form.tsx` (une étape à la fois). Coordonnées validées dans `src/lib/request-schema.ts`.
- **Textes de la page** : `src/app/page.tsx`.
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
