/**
 * Questionnaire de cadrage du besoin : seul endroit où vivent les questions,
 * leurs choix, les règles (champ obligatoire, question conditionnelle) et le
 * texte envoyé à l'équipe. Le formulaire, l'API et l'e-mail s'en servent tous.
 */
import { z } from 'zod';

export interface Choice {
  value: string;
  label: string;
  hint?: string;
}
type Value<T extends readonly Choice[]> = T[number]['value'];

const enumOf = <const T extends readonly Choice[]>(opts: T) => z.enum(opts.map((o) => o.value) as [Value<T>, ...Value<T>[]]);
const labelOf = (opts: readonly Choice[], v: string | undefined) => opts.find((o) => o.value === v)?.label ?? '—';
const labelsOf = (opts: readonly Choice[], vs: readonly string[] | undefined) =>
  vs?.length ? opts.filter((o) => vs.includes(o.value)).map((o) => o.label).join(', ') : '—';

// ── Choix proposés ────────────────────────────────────────────────────────────

export const ORIGINS = [
  { value: 'capsule', label: 'capsule corp', hint: 'Nous avons réalisé votre site, ou nous l’hébergeons.' },
  { value: 'ailleurs', label: 'Un autre prestataire, ou vous-même', hint: 'Votre site a été fait ou est hébergé ailleurs.' },
  { value: 'aucun', label: 'Je n’ai pas encore de site', hint: 'Il est à créer.' },
] as const;

export const SITE_TYPES = [
  { value: 'vitrine', label: 'Site vitrine', hint: 'Vous présentez vos services.' },
  { value: 'shop', label: 'Boutique en ligne', hint: 'Vous vendez directement sur le site.' },
  { value: 'reservation', label: 'Rendez-vous ou réservation', hint: 'Vos clients réservent en ligne.' },
  { value: 'autre', label: 'Autre' },
] as const;

export const CATALOG_SIZES = [
  { value: 'petit', label: 'Moins de 50 produits' },
  { value: 'moyen', label: '50 à 500 produits' },
  { value: 'grand', label: 'Plus de 500 produits' },
] as const;

export const SECTORS = [
  { value: 'batiment', label: 'Artisan du bâtiment' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'horeca', label: 'Horeca' },
  { value: 'sante', label: 'Santé et bien-être' },
  { value: 'services-pro', label: 'Services aux entreprises' },
  { value: 'liberal', label: 'Profession libérale' },
  { value: 'industrie', label: 'Industrie' },
  { value: 'autre', label: 'Autre' },
] as const;

export const AUDIENCES = [
  { value: 'particuliers', label: 'Des particuliers' },
  { value: 'entreprises', label: 'Des entreprises' },
  { value: 'les-deux', label: 'Les deux' },
] as const;

export const ZONES = [
  { value: 'ville', label: 'Ma ville et alentours', hint: 'Liège, Namur, Charleroi…' },
  { value: 'region', label: 'Ma région', hint: 'Wallonie, Bruxelles, plusieurs villes.' },
  { value: 'belgique', label: 'Toute la Belgique' },
  { value: 'international', label: 'International' },
] as const;

export const YES_NO = [
  { value: 'oui', label: 'Oui' },
  { value: 'non', label: 'Non' },
] as const;

export const YES_NO_UNKNOWN = [
  { value: 'oui', label: 'Oui' },
  { value: 'non', label: 'Non' },
  { value: 'nsp', label: 'Je ne sais pas' },
] as const;

export const LANGUAGES = [
  { value: 'fr', label: 'Français' },
  { value: 'nl', label: 'Néerlandais' },
  { value: 'en', label: 'Anglais' },
  { value: 'de', label: 'Allemand' },
] as const;

export const TRANSLATIONS = [
  { value: 'complet', label: 'Oui, entièrement' },
  { value: 'partiel', label: 'En partie' },
  { value: 'non', label: 'Non' },
] as const;

export const GOALS = [
  { value: 'appels', label: 'Plus d’appels' },
  { value: 'devis', label: 'Plus de demandes de devis' },
  { value: 'ventes', label: 'Plus de ventes en ligne' },
  { value: 'reservations', label: 'Plus de réservations' },
  { value: 'visibilite', label: 'Être plus visible que mes concurrents' },
] as const;

export const SOURCES = [
  { value: 'bouche', label: 'Le bouche-à-oreille' },
  { value: 'google', label: 'Google' },
  { value: 'reseaux', label: 'Les réseaux sociaux' },
  { value: 'pub', label: 'La publicité' },
  { value: 'nsp', label: 'Je ne sais pas' },
] as const;

export const SEO_HISTORY = [
  { value: 'jamais', label: 'Jamais' },
  { value: 'seul', label: 'Oui, nous-mêmes' },
  { value: 'agence', label: 'Oui, avec une agence' },
] as const;

export const KEYWORD_SOURCES = [
  { value: 'liste', label: 'Oui, j’ai une liste', hint: 'Vous pourrez la coller à l’écran suivant.' },
  { value: 'idees', label: 'J’ai quelques idées', hint: 'Les recherches qu’un client ferait pour vous trouver.' },
  { value: 'aucune', label: 'Non, créez-la', hint: 'Nous la construisons pendant l’audit.' },
] as const;

export const KEYWORD_SCOPES = [
  { value: 'conseil', label: 'Conseillez-moi', hint: 'Nous le fixons après l’audit.' },
  { value: 'trentaine', label: 'Une trentaine', hint: 'Une activité locale, peu de services.' },
  { value: 'cinquante-cent', label: '50 à 100' },
  { value: 'cent-plus', label: 'Plus de 100', hint: 'Beaucoup de services, de produits ou de zones.' },
] as const;

export const WRITERS = [
  { value: 'nous', label: 'Vous rédigez pour moi' },
  { value: 'matiere', label: 'Je fournis la matière, vous rédigez' },
  { value: 'client', label: 'Je rédige moi-même' },
] as const;

export const CONTENT_PACES = [
  { value: 'conseil', label: 'Conseillez-moi' },
  { value: 'un', label: '1 par mois' },
  { value: 'deux', label: '2 par mois' },
  { value: 'quatre-plus', label: '4 ou plus par mois' },
] as const;

export const SEA_INTEREST = [
  { value: 'non', label: 'Non' },
  { value: 'oui', label: 'Oui, ça m’intéresse' },
  { value: 'en-cours', label: 'J’ai déjà des annonces' },
] as const;

export const STARTS = [
  { value: 'vite', label: 'Dès que possible' },
  { value: 'trimestre', label: 'Dans 1 à 3 mois' },
  { value: 'plus-tard', label: 'Plus tard' },
] as const;

// ── Schéma : types et longueurs. Les règles « obligatoire si… » sont dans checkNeeds. ──

const multiline = (max: number) => z.string().trim().max(max, `${max} caractères au maximum.`).optional();
const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères au maximum.`)
    .refine((v) => !/[\r\n]/.test(v), 'Une seule ligne, sans retour à la ligne.')
    .optional();

export const needsSchema = z.object({
  origin: enumOf(ORIGINS).optional(),
  siteUrl: line(200),
  siteType: enumOf(SITE_TYPES).optional(),
  catalogSize: enumOf(CATALOG_SIZES).optional(),
  sector: enumOf(SECTORS).optional(),
  sectorOther: line(120),
  services: multiline(1000),
  audience: enumOf(AUDIENCES).optional(),
  zone: enumOf(ZONES).optional(),
  cities: line(300),
  premises: enumOf(YES_NO).optional(),
  premisesCount: z.number().int().min(1, 'Au moins 1.').max(500, '500 au maximum.').optional(),
  googleProfile: enumOf(YES_NO_UNKNOWN).optional(),
  languages: z.array(enumOf(LANGUAGES)).max(LANGUAGES.length).optional(),
  translated: enumOf(TRANSLATIONS).optional(),
  goals: z.array(enumOf(GOALS)).max(GOALS.length).optional(),
  sources: z.array(enumOf(SOURCES)).max(SOURCES.length).optional(),
  seoHistory: enumOf(SEO_HISTORY).optional(),
  searchConsole: enumOf(YES_NO_UNKNOWN).optional(),
  analytics: enumOf(YES_NO_UNKNOWN).optional(),
  competitor1: line(200),
  competitor2: line(200),
  competitor3: line(200),
  keywordSource: enumOf(KEYWORD_SOURCES).optional(),
  keywordList: multiline(4000),
  keywordIdeas: multiline(1000),
  keywordScope: enumOf(KEYWORD_SCOPES).optional(),
  writer: enumOf(WRITERS).optional(),
  contentPace: enumOf(CONTENT_PACES).optional(),
  sea: enumOf(SEA_INTEREST).optional(),
  start: enumOf(STARTS).optional(),
  season: line(200),
});

export type Needs = z.infer<typeof needsSchema>;
export type NeedsField = keyof Needs;
export type NeedsErrors = Partial<Record<NeedsField, string>>;

export function emptyNeeds(): Needs {
  return { languages: ['fr'], goals: [], sources: [], keywordScope: 'conseil', contentPace: 'conseil' };
}

// ── Questions conditionnelles et règles ───────────────────────────────────────

export const hasSite = (n: Needs) => n.origin !== undefined && n.origin !== 'aucun';
export const isShop = (n: Needs) => hasSite(n) && n.siteType === 'shop';
export const needsCities = (n: Needs) => n.zone === 'ville' || n.zone === 'region';
export const isMultilingual = (n: Needs) => (n.languages?.length ?? 0) > 1;
export const asksTranslation = (n: Needs) => hasSite(n) && isMultilingual(n);

const blank = (s: string | undefined) => !s || !s.trim();

/** Champs obligatoires et questions conditionnelles. Renvoie un message par champ à corriger. */
export function checkNeeds(n: Needs): NeedsErrors {
  const e: NeedsErrors = {};
  if (!n.origin) e.origin = 'Indiquez qui a réalisé votre site.';
  if (hasSite(n) && !n.siteType) e.siteType = 'Choisissez le type de site.';
  if (isShop(n) && !n.catalogSize) e.catalogSize = 'Indiquez la taille de votre catalogue.';

  if (!n.sector) e.sector = 'Choisissez votre secteur.';
  if (n.sector === 'autre' && blank(n.sectorOther)) e.sectorOther = 'Précisez votre secteur.';
  if (blank(n.services) || n.services!.trim().length < 3) e.services = 'Décrivez vos principaux services ou produits.';
  if (!n.audience) e.audience = 'Indiquez à qui vous vendez.';

  if (!n.zone) e.zone = 'Indiquez où sont vos clients.';
  if (needsCities(n) && blank(n.cities)) e.cities = 'Indiquez les villes ou communes visées.';
  if (!n.premises) e.premises = 'Indiquez si vos clients viennent chez vous.';
  if (n.premises === 'oui' && !n.premisesCount) e.premisesCount = 'Indiquez combien de lieux.';
  if (!n.googleProfile) e.googleProfile = 'Indiquez si vous avez une fiche Google.';

  if (!n.languages?.length) e.languages = 'Choisissez au moins une langue.';
  if (asksTranslation(n) && !n.translated) e.translated = 'Indiquez si votre site est déjà traduit.';

  if (!n.goals?.length) e.goals = 'Choisissez au moins un objectif.';
  if (!n.seoHistory) e.seoHistory = 'Indiquez si vous avez déjà travaillé votre référencement.';

  if (!n.keywordSource) e.keywordSource = 'Indiquez si vous avez déjà des mots-clés.';
  if (n.keywordSource === 'liste' && blank(n.keywordList)) e.keywordList = 'Collez votre liste de mots-clés.';
  if (n.keywordSource === 'idees' && blank(n.keywordIdeas)) e.keywordIdeas = 'Donnez au moins une recherche.';
  if (!n.keywordScope) e.keywordScope = 'Choisissez une réponse.';

  if (!n.writer) e.writer = 'Indiquez qui rédige les contenus.';
  if (!n.contentPace) e.contentPace = 'Choisissez une réponse.';
  if (!n.sea) e.sea = 'Indiquez si la publicité Google vous intéresse.';
  if (!n.start) e.start = 'Indiquez quand vous voulez démarrer.';
  return e;
}

// ── Étapes du formulaire ──────────────────────────────────────────────────────

export const STEPS = [
  { id: 'site', title: 'Votre site', fields: ['origin', 'siteUrl', 'siteType', 'catalogSize'] },
  { id: 'activite', title: 'Votre activité', fields: ['sector', 'sectorOther', 'services', 'audience'] },
  { id: 'clients', title: 'Où sont vos clients', fields: ['zone', 'cities', 'premises', 'premisesCount', 'googleProfile'] },
  { id: 'langues', title: 'Langues visées', fields: ['languages', 'translated'] },
  { id: 'objectifs', title: 'Vos objectifs', fields: ['goals', 'sources', 'seoHistory', 'searchConsole', 'analytics'] },
  { id: 'concurrents', title: 'Vos concurrents', fields: ['competitor1', 'competitor2', 'competitor3'] },
  { id: 'mots-cles', title: 'Les mots-clés', fields: ['keywordSource', 'keywordList', 'keywordIdeas', 'keywordScope'] },
  { id: 'contenus', title: 'Contenus, publicité et délais', fields: ['writer', 'contentPace', 'sea', 'start', 'season'] },
  { id: 'contact', title: 'Vos coordonnées', fields: [] },
] as const satisfies readonly { id: string; title: string; fields: readonly NeedsField[] }[];

// ── Texte envoyé à l'équipe (et montré au client avant l'envoi) ───────────────

const indent = (s: string) =>
  s
    .trim()
    .split(/\r?\n/)
    .map((l) => `    ${l.trim()}`)
    .filter((l) => l.trim())
    .join('\n');

/** Points qui pèsent sur le devis, déduits des réponses (sans recommandation de formule). */
export function needsAlerts(n: Needs): string[] {
  const out: string[] = [];
  if (n.origin === 'ailleurs') out.push('Site fait ou hébergé ailleurs : reprise à prévoir (migration ou refonte).');
  if (n.origin === 'aucun') out.push('Pas encore de site : création à prévoir.');
  if (isShop(n) && n.catalogSize === 'grand') out.push('Boutique de plus de 500 produits.');
  if (asksTranslation(n) && n.translated !== 'complet') out.push('Plusieurs langues visées, site pas entièrement traduit.');
  if (n.sea === 'oui') out.push('Intéressé par la publicité Google : proposition à établir.');
  if (n.start === 'vite') out.push('Souhaite démarrer dès que possible.');
  if (n.searchConsole !== 'oui') out.push('Accès Google Search Console à obtenir.');
  return out;
}

/** `alerts: false` pour le récapitulatif montré au client : les points d'attention sont internes. */
export function needsText(n: Needs, { alerts = true }: { alerts?: boolean } = {}): string {
  const competitors = [n.competitor1, n.competitor2, n.competitor3].filter((c): c is string => !blank(c));
  const sections: [string, (string | null | false | undefined)[]][] = [
    [
      'SITE',
      [
        `Réalisé ou hébergé par : ${labelOf(ORIGINS, n.origin)}`,
        hasSite(n) && `Adresse : ${n.siteUrl?.trim() || '—'}`,
        hasSite(n) && `Type : ${labelOf(SITE_TYPES, n.siteType)}${isShop(n) ? ` (${labelOf(CATALOG_SIZES, n.catalogSize)})` : ''}`,
      ],
    ],
    [
      'ACTIVITÉ',
      [
        `Secteur : ${labelOf(SECTORS, n.sector)}${n.sector === 'autre' && n.sectorOther ? ` : ${n.sectorOther}` : ''}`,
        `Clientèle : ${labelOf(AUDIENCES, n.audience)}`,
        `Services et produits principaux :\n${indent(n.services ?? '—')}`,
      ],
    ],
    [
      'CLIENTS',
      [
        `Zone : ${labelOf(ZONES, n.zone)}${needsCities(n) && n.cities ? ` : ${n.cities}` : ''}`,
        `Lieu où les clients viennent : ${n.premises === 'oui' ? `oui (${n.premisesCount ?? '?'})` : labelOf(YES_NO, n.premises)}`,
        `Fiche Google : ${labelOf(YES_NO_UNKNOWN, n.googleProfile)}`,
      ],
    ],
    [
      'LANGUES',
      [`Langues visées : ${labelsOf(LANGUAGES, n.languages)}`, asksTranslation(n) && `Site déjà traduit : ${labelOf(TRANSLATIONS, n.translated)}`],
    ],
    [
      'OBJECTIFS',
      [
        `Priorités : ${labelsOf(GOALS, n.goals)}`,
        `Les clients viennent aujourd'hui de : ${labelsOf(SOURCES, n.sources)}`,
        `Référencement déjà travaillé : ${labelOf(SEO_HISTORY, n.seoHistory)}`,
        `Accès Search Console : ${labelOf(YES_NO_UNKNOWN, n.searchConsole)} · Analytics : ${labelOf(YES_NO_UNKNOWN, n.analytics)}`,
      ],
    ],
    ['CONCURRENTS', competitors.length ? competitors.map((c) => `- ${c}`) : ['À identifier par nous']],
    [
      'MOTS-CLÉS',
      [
        `Liste existante : ${labelOf(KEYWORD_SOURCES, n.keywordSource)}`,
        n.keywordSource === 'liste' && n.keywordList && indent(n.keywordList),
        n.keywordSource === 'idees' && n.keywordIdeas && indent(n.keywordIdeas),
        `Nombre visé : ${labelOf(KEYWORD_SCOPES, n.keywordScope)}`,
      ],
    ],
    [
      'CONTENUS, PUBLICITÉ ET DÉLAIS',
      [
        `Rédaction : ${labelOf(WRITERS, n.writer)}`,
        `Nouveaux contenus souhaités : ${labelOf(CONTENT_PACES, n.contentPace)}`,
        `Publicité Google : ${labelOf(SEA_INTEREST, n.sea)}`,
        `Démarrage : ${labelOf(STARTS, n.start)}${n.season ? ` · Période importante : ${n.season}` : ''}`,
      ],
    ],
  ];
  const notes = alerts ? needsAlerts(n) : [];
  if (notes.length) sections.push(['À NOTER', notes.map((a) => `- ${a}`)]);
  return sections.map(([title, lines]) => [title, ...lines.filter((l): l is string => typeof l === 'string')].join('\n')).join('\n\n');
}

export const sectorLabel = (n: Needs) => labelOf(SECTORS, n.sector);
export const zoneLabel = (n: Needs) => labelOf(ZONES, n.zone);
