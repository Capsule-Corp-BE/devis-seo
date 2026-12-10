import { describe, expect, it } from 'vitest';
import { checkNeeds, emptyNeeds, needsAlerts, needsText, STEPS, type Needs } from '@/lib/needs';
import { validNeeds } from './fixtures';

const withNeeds = (over: Partial<Needs>): Needs => ({ ...validNeeds(), ...over });

describe('checkNeeds', () => {
  it('accepte un besoin complet', () => {
    expect(checkNeeds(validNeeds())).toEqual({});
  });

  it('signale toutes les réponses obligatoires sur un formulaire vide', () => {
    expect(Object.keys(checkNeeds(emptyNeeds())).sort()).toEqual(
      ['audience', 'goals', 'googleProfile', 'keywordSource', 'origin', 'premises', 'sector', 'seoHistory', 'services', 'sea', 'start', 'writer', 'zone'].sort(),
    );
  });

  it('ne pose pas les questions sur le site quand il n’existe pas encore', () => {
    const e = checkNeeds(withNeeds({ origin: 'aucun', siteType: undefined, languages: ['fr', 'nl'] }));
    expect(e.siteType).toBeUndefined();
    expect(e.translated).toBeUndefined();
  });

  it('demande la taille du catalogue pour une boutique', () => {
    expect(checkNeeds(withNeeds({ siteType: 'shop' })).catalogSize).toBeTruthy();
    expect(checkNeeds(withNeeds({ siteType: 'shop', catalogSize: 'grand' })).catalogSize).toBeUndefined();
  });

  it('demande les villes seulement pour une zone locale ou régionale', () => {
    expect(checkNeeds(withNeeds({ zone: 'region', cities: '' })).cities).toBeTruthy();
    expect(checkNeeds(withNeeds({ zone: 'belgique', cities: '' })).cities).toBeUndefined();
  });

  it('demande si le site est traduit quand plusieurs langues sont visées', () => {
    expect(checkNeeds(withNeeds({ languages: ['fr', 'nl'] })).translated).toBeTruthy();
    expect(checkNeeds(withNeeds({ languages: ['fr', 'nl'], translated: 'partiel' })).translated).toBeUndefined();
  });

  it('demande la liste ou les idées de mots-clés selon la réponse', () => {
    expect(checkNeeds(withNeeds({ keywordSource: 'liste' })).keywordList).toBeTruthy();
    expect(checkNeeds(withNeeds({ keywordSource: 'idees', keywordIdeas: ' ' })).keywordIdeas).toBeTruthy();
    expect(checkNeeds(withNeeds({ keywordSource: 'aucune', keywordIdeas: undefined })).keywordIdeas).toBeUndefined();
  });

  it('demande le nombre de lieux quand les clients viennent sur place', () => {
    expect(checkNeeds(withNeeds({ premises: 'oui' })).premisesCount).toBeTruthy();
  });

  it('rattache chaque règle à une étape du formulaire', () => {
    const stepFields = STEPS.flatMap((s) => s.fields as readonly string[]);
    const all = { ...checkNeeds(emptyNeeds()), ...checkNeeds({ ...emptyNeeds(), origin: 'ailleurs', sector: 'autre', zone: 'ville', premises: 'oui', languages: ['fr', 'nl'], keywordSource: 'liste' }) };
    for (const field of Object.keys(all)) expect(stepFields).toContain(field);
  });
});

describe('needsText', () => {
  it('présente le besoin par thème, sans les questions qui ne se posaient pas', () => {
    const text = needsText(validNeeds());
    for (const title of ['SITE', 'ACTIVITÉ', 'CLIENTS', 'LANGUES', 'OBJECTIFS', 'CONCURRENTS', 'MOTS-CLÉS', 'CONTENUS, PUBLICITÉ ET DÉLAIS']) {
      expect(text).toContain(`${title}\n`);
    }
    expect(text).toContain('    Installation de pompe à chaleur');
    expect(text).toContain('- chauffage-liege.be');
    expect(text).not.toContain('Site déjà traduit');
    expect(text).toContain('Type : Site vitrine\n');
  });

  it('annonce des concurrents à identifier quand aucun n’est donné', () => {
    expect(needsText(withNeeds({ competitor1: undefined }))).toContain('CONCURRENTS\nÀ identifier par nous');
  });

  it('garde les points d’attention pour l’équipe, pas pour le récapitulatif du client', () => {
    const n = withNeeds({ origin: 'ailleurs' });
    expect(needsText(n)).toContain('À NOTER');
    expect(needsText(n, { alerts: false })).not.toContain('À NOTER');
  });
});

describe('needsAlerts', () => {
  it('relève ce qui pèse sur le devis', () => {
    const alerts = needsAlerts(withNeeds({ origin: 'ailleurs', siteType: 'shop', catalogSize: 'grand', languages: ['fr', 'nl'], translated: 'non' }));
    expect(alerts.join('\n')).toMatch(/reprise à prévoir/);
    expect(alerts.join('\n')).toMatch(/plus de 500 produits/);
    expect(alerts.join('\n')).toMatch(/pas entièrement traduit/);
  });
});
