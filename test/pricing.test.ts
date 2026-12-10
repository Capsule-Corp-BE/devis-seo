import { describe, expect, it } from 'vitest';
import {
  COMMITMENT_MONTHS,
  computeQuote,
  defaultSelection,
  formatEur,
  isIncluded,
  recapText,
  recommendPack,
  type Selection,
} from '@/lib/pricing';

const base = (over: Partial<Selection> = {}): Selection => ({ ...defaultSelection(), ...over });

describe('recommendPack', () => {
  it('conseille le Pack Local pour un site vitrine dans une ville', () => {
    expect(recommendPack('vitrine', 'ville')).toBe('local');
  });
  it('conseille le Pack Croissance pour une région ou un site bilingue', () => {
    expect(recommendPack('vitrine', 'region')).toBe('growth');
    expect(recommendPack('bilingue', 'ville')).toBe('growth');
  });
  it('conseille le Pack Performance pour une boutique ou tout le pays', () => {
    expect(recommendPack('shop', 'ville')).toBe('perf');
    expect(recommendPack('vitrine', 'pays')).toBe('perf');
  });
});

describe('computeQuote', () => {
  it('chiffre le Pack Local seul, audit déduit du premier mois', () => {
    const q = computeQuote(base());
    expect(q.monthly).toBe(250);
    expect(q.audit).toBe(450);
    expect(q.deduction).toBe(250);
    expect(q.lines).toEqual([]);
    expect(q.total).toBe(450 + COMMITMENT_MONTHS * 250 - 250);
  });

  it('additionne les suppléments et ignore les options incluses', () => {
    const q = computeQuote(
      base({ pack: 'growth', site: 'bilingue', keywords: 125, extraContents: 2, frequency: 'quinzaine', options: ['call', 'ads'] }),
    );
    expect(q.lines.map((l) => [l.label, l.amount])).toEqual([
      ['+50 mots-clés suivis', 100],
      ['+2 contenus par mois', 380],
      ['Néerlandais', 350],
      ['Rapport toutes les deux semaines', 120],
      ['Analyse publicité Google', 90],
    ]);
    expect(q.monthly).toBe(1540);
    expect(q.deduction).toBe(450);
    expect(q.total).toBe(450 + 3 * 1540 - 450);
  });

  it('ne facture pas le néerlandais dans le Pack Performance', () => {
    const q = computeQuote(base({ pack: 'perf', site: 'bilingue', keywords: 150 }));
    expect(q.lines).toEqual([]);
    expect(q.monthly).toBe(1000);
  });

  it('ramène les mots-clés au minimum de la formule et compte les tranches entamées', () => {
    expect(computeQuote(base({ pack: 'growth', keywords: 10 })).keywords).toBe(75);
    const q = computeQuote(base({ keywords: 31 }));
    expect(q.lines).toEqual([{ label: '+1 mots-clés suivis', amount: 50 }]);
  });

  it('borne les contenus supplémentaires entre 0 et 8', () => {
    expect(computeQuote(base({ extraContents: -3 })).extraContents).toBe(0);
    expect(computeQuote(base({ extraContents: 40 })).extraContents).toBe(8);
  });
});

describe('isIncluded', () => {
  it("inclut l'appel mensuel dès le Pack Croissance", () => {
    expect(isIncluded('call', 'local')).toBe(false);
    expect(isIncluded('call', 'growth')).toBe(true);
    expect(isIncluded('ads', 'growth')).toBe(false);
    expect(isIncluded('ads', 'perf')).toBe(true);
  });
});

describe('recapText', () => {
  it('résume le choix et les montants, avec la publicité si demandée', () => {
    const sel = base({ pack: 'growth', sea: true });
    const text = recapText(sel, computeQuote(sel));
    expect(text).toContain('Formule : Pack Croissance');
    expect(text).toContain(`Mensuel : ${formatEur(500)} HT`);
    expect(text).toContain('Total sur 3 mois');
    expect(text).toContain('Visibilité dans les IA (GEO) : incluse');
    expect(text).toContain('Contenus publiés : 2 contenus par mois');
    expect(text).toContain('publicité Google');
  });

  it('additionne les contenus inclus et les contenus en plus', () => {
    const sel = base({ extraContents: 2 });
    expect(recapText(sel, computeQuote(sel))).toContain('Contenus publiés : 3 contenus par mois (1 inclus + 2 en plus)');
  });

  it('signale un site à reprendre quand il ne vient pas de chez nous', () => {
    const ailleurs = base({ origin: 'ailleurs' });
    expect(recapText(ailleurs, computeQuote(ailleurs))).toContain('reprise du site à prévoir');
    const chezNous = base({ origin: 'capsule' });
    expect(recapText(chezNous, computeQuote(chezNous))).toContain('Réalisé ou hébergé par capsule corp : oui');
  });
});
