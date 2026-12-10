/**
 * Grille tarifaire et calcul du devis. Seul endroit où vivent les prix :
 * la page s'en sert pour l'affichage, l'API pour recalculer la demande reçue.
 * Montants en euros HT.
 */

export type SiteKind = 'vitrine' | 'bilingue' | 'shop';
/** Qui a réalisé ou héberge le site : nous ne travaillons le SEO que sur les sites que nous avons en main. */
export type SiteOrigin = 'capsule' | 'ailleurs';
export type Zone = 'ville' | 'region' | 'pays';
export type PackId = 'local' | 'growth' | 'perf';
export type Frequency = 'mensuel' | 'quinzaine';
export type OptionId = 'call' | 'ads';

export const SITE_KINDS = ['vitrine', 'bilingue', 'shop'] as const satisfies readonly SiteKind[];
export const ORIGINS = ['capsule', 'ailleurs'] as const satisfies readonly SiteOrigin[];
export const ZONES = ['ville', 'region', 'pays'] as const satisfies readonly Zone[];
export const PACK_IDS = ['local', 'growth', 'perf'] as const satisfies readonly PackId[];
export const FREQUENCIES = ['mensuel', 'quinzaine'] as const satisfies readonly Frequency[];
export const OPTION_IDS = ['call', 'ads'] as const satisfies readonly OptionId[];

export const COMMITMENT_MONTHS = 3;
export const KEYWORD_STEP = 25;
export const KEYWORD_MAX = 300;
export const EXTRA_CONTENT_MAX = 8;

const AUDIT_PRICE: Record<SiteKind, number> = { vitrine: 450, bilingue: 450, shop: 450 };
const KEYWORD_STEP_PRICE = 50;
const EXTRA_CONTENT_PRICE = 190;
const FORTNIGHTLY_REPORT_PRICE = 120;
const DUTCH_PRICE = 350;

export interface Pack {
  id: PackId;
  name: string;
  price: number;
  keywords: number;
  /** Contenus publiés chaque mois, compris dans le prix. */
  contents: number;
  audience: string;
  items: string[];
}

export const PACKS: Record<PackId, Pack> = {
  local: {
    id: 'local',
    name: 'Pack Local',
    price: 250,
    keywords: 30,
    contents: 1,
    audience: 'Artisans, commerces et indépendants',
    items: ['Optimisation de la fiche Google', '1 contenu publié par mois', 'Corrections sur le site', 'Rapport mensuel'],
  },
  growth: {
    id: 'growth',
    name: 'Pack Croissance',
    price: 500,
    keywords: 75,
    contents: 2,
    audience: 'PME',
    items: ['Tout le Pack Local', '2 contenus publiés par mois', 'Maillage entre vos pages', 'Appel mensuel'],
  },
  perf: {
    id: 'perf',
    name: 'Pack Performance',
    price: 1000,
    keywords: 150,
    contents: 4,
    audience: 'Boutiques en ligne et secteurs concurrentiels',
    items: ['Tout le Pack Croissance', '4 contenus publiés par mois', 'Français et néerlandais', 'Relations presse en ligne'],
  },
};

export interface ServiceOption {
  id: OptionId;
  name: string;
  description: string;
  price: number;
  includedFrom: PackId;
}

export const OPTIONS: Record<OptionId, ServiceOption> = {
  call: {
    id: 'call',
    name: 'Appel mensuel de 30 minutes',
    description: 'Nous présentons le rapport et le plan du mois suivant.',
    price: 60,
    includedFrom: 'growth',
  },
  ads: {
    id: 'ads',
    name: 'Analyse publicité Google',
    description: 'Ce que coûterait la même visibilité en annonces payantes, et ce que font vos concurrents.',
    price: 90,
    includedFrom: 'perf',
  },
};

export const SITE_LABELS: Record<SiteKind, string> = { vitrine: 'Site vitrine', bilingue: 'Site FR + NL', shop: 'Boutique en ligne' };
export const ZONE_LABELS: Record<Zone, string> = { ville: 'Ville et alentours', region: 'Région', pays: 'Belgique ou plus' };

export interface Selection {
  site: SiteKind;
  origin: SiteOrigin;
  zone: Zone;
  pack: PackId;
  keywords: number;
  extraContents: number;
  frequency: Frequency;
  options: OptionId[];
  sea: boolean;
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  pack: Pack;
  keywords: number;
  extraContents: number;
  lines: QuoteLine[];
  monthly: number;
  audit: number;
  deduction: number;
  total: number;
}

export function defaultSelection(): Selection {
  return { site: 'vitrine', origin: 'ailleurs', zone: 'ville', pack: 'local', keywords: 30, extraContents: 0, frequency: 'mensuel', options: [], sea: false };
}

export function recommendPack(site: SiteKind, zone: Zone): PackId {
  if (site === 'shop' || zone === 'pays') return 'perf';
  if (site === 'bilingue' || zone === 'region') return 'growth';
  return 'local';
}

export function isIncluded(option: OptionId, pack: PackId): boolean {
  return PACK_IDS.indexOf(pack) >= PACK_IDS.indexOf(OPTIONS[option].includedFrom);
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));

export function computeQuote(sel: Selection): Quote {
  const pack = PACKS[sel.pack];
  const keywords = clamp(sel.keywords, pack.keywords, KEYWORD_MAX);
  const extraContents = clamp(sel.extraContents, 0, EXTRA_CONTENT_MAX);
  const lines: QuoteLine[] = [];

  const extraKeywords = keywords - pack.keywords;
  if (extraKeywords > 0) {
    lines.push({ label: `+${extraKeywords} mots-clés suivis`, amount: Math.ceil(extraKeywords / KEYWORD_STEP) * KEYWORD_STEP_PRICE });
  }
  if (extraContents > 0) {
    lines.push({ label: `+${extraContents} contenu${extraContents > 1 ? 's' : ''} par mois`, amount: extraContents * EXTRA_CONTENT_PRICE });
  }
  if (sel.site === 'bilingue' && sel.pack !== 'perf') lines.push({ label: 'Néerlandais', amount: DUTCH_PRICE });
  if (sel.frequency === 'quinzaine') lines.push({ label: 'Rapport toutes les deux semaines', amount: FORTNIGHTLY_REPORT_PRICE });
  for (const id of OPTION_IDS) {
    if (sel.options.includes(id) && !isIncluded(id, sel.pack)) lines.push({ label: OPTIONS[id].name, amount: OPTIONS[id].price });
  }

  const monthly = pack.price + lines.reduce((sum, l) => sum + l.amount, 0);
  const audit = AUDIT_PRICE[sel.site];
  const deduction = Math.min(audit, monthly);
  return { pack, keywords, extraContents, lines, monthly, audit, deduction, total: audit + COMMITMENT_MONTHS * monthly - deduction };
}

export const prices = {
  keywordStep: KEYWORD_STEP_PRICE,
  extraContent: EXTRA_CONTENT_PRICE,
  fortnightlyReport: FORTNIGHTLY_REPORT_PRICE,
  dutch: DUTCH_PRICE,
} as const;

const eurFormat = new Intl.NumberFormat('fr-BE', { maximumFractionDigits: 0 });
export const formatEur = (n: number) => `${eurFormat.format(n)} €`;
export const formatContents = (n: number) => `${n} contenu${n > 1 ? 's' : ''}`;

export function recapText(sel: Selection, q: Quote): string {
  const out = [
    'Estimation SEO – capsule corp',
    '',
    `Site : ${SITE_LABELS[sel.site]}`,
    sel.origin === 'capsule'
      ? 'Réalisé ou hébergé par capsule corp : oui'
      : 'Réalisé ou hébergé par capsule corp : non, reprise du site à prévoir (migration ou refonte, sur devis)',
    `Zone : ${ZONE_LABELS[sel.zone]}`,
    `Formule : ${q.pack.name} (${formatEur(q.pack.price)}/mois)`,
    ...q.lines.map((l) => `  · ${l.label} : ${formatEur(l.amount)}/mois`),
    `Mots-clés suivis : ${q.keywords}`,
    `Contenus publiés : ${formatContents(q.pack.contents + q.extraContents)} par mois${q.extraContents ? ` (${q.pack.contents} inclus + ${q.extraContents} en plus)` : ''}`,
    'Visibilité dans les IA (GEO) : incluse',
    `Rapport : ${sel.frequency === 'quinzaine' ? 'toutes les deux semaines' : 'mensuel'}`,
  ];
  const services = OPTION_IDS.filter((id) => isIncluded(id, sel.pack) || sel.options.includes(id)).map((id) => OPTIONS[id].name);
  if (services.length) out.push(`Services : ${services.join(', ')}`);
  if (sel.sea) out.push('Intéressé aussi par la publicité Google (SEA) : proposition à établir');
  out.push(
    '',
    `Mensuel : ${formatEur(q.monthly)} HT`,
    `Audit de départ : ${formatEur(q.audit)} HT (déduit du 1er mois à hauteur de ${formatEur(q.deduction)})`,
    `Total sur ${COMMITMENT_MONTHS} mois : ${formatEur(q.total)} HT`,
    'Estimation indicative, TVA 21 % en sus.',
  );
  return out.join('\n');
}
