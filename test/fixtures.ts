import type { Needs } from '@/lib/needs';

/** Un besoin complet et valide : un chauffagiste liégeois, site réalisé chez nous. */
export const validNeeds = (): Needs => ({
  origin: 'capsule',
  siteUrl: 'chauffage-dupont.be',
  siteType: 'vitrine',
  sector: 'batiment',
  services: 'Dépannage de chaudière\nInstallation de pompe à chaleur\nEntretien annuel',
  audience: 'particuliers',
  zone: 'ville',
  cities: 'Liège, Seraing',
  premises: 'non',
  googleProfile: 'oui',
  languages: ['fr'],
  goals: ['appels', 'devis'],
  sources: ['bouche'],
  seoHistory: 'jamais',
  searchConsole: 'nsp',
  competitor1: 'chauffage-liege.be',
  keywordSource: 'idees',
  keywordIdeas: 'chauffagiste liège\nchaudière en panne',
  keywordScope: 'conseil',
  writer: 'nous',
  contentPace: 'conseil',
  sea: 'oui',
  start: 'vite',
});

export const validBody = () => ({
  contact: {
    name: 'Marie Dupont',
    company: 'Chauffage Dupont',
    email: 'marie@example.be',
    phone: '+32 4 123 45 67',
    message: 'Nous voulons plus d’appels à Liège.',
    consent: true as const,
  },
  needs: validNeeds(),
  company_url: '',
});
