import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

/** Sans SMTP, le serveur de développement écrit chaque demande dans mail-outbox/. */
const OUTBOX = path.join(process.cwd(), 'mail-outbox');
const outboxFiles = async () => (await readdir(OUTBOX).catch(() => [])).sort();

const form = (page: Page) => page.getByRole('dialog').locator('form');
/** Le bouton du haut de page ouvre la modale du formulaire. */
async function openForm(page: Page) {
  await page.goto('/');
  await page.locator('.hero-actions').getByRole('link', { name: 'décrire mon besoin' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}
const next = (page: Page) => form(page).getByRole('button', { name: 'suivant' }).click();
const pick = (page: Page, question: string | RegExp, answer: string | RegExp) =>
  form(page).getByRole('group', { name: question }).getByRole('radio', { name: answer }).check();
const tick = (page: Page, question: string | RegExp, answer: string | RegExp) =>
  form(page).getByRole('group', { name: question }).getByRole('checkbox', { name: answer }).check();
const stepTitle = (page: Page) => form(page).getByRole('heading', { level: 3 });

test('un visiteur décrit son besoin étape par étape et envoie sa demande', async ({ page }) => {
  await openForm(page);

  // 1. Site fait ailleurs : la condition d'accès s'affiche.
  await expect(stepTitle(page)).toHaveText('Votre site');
  await pick(page, /Qui a réalisé votre site/, /Un autre prestataire/);
  await expect(form(page)).toContainText('que nous avons réalisés ou que nous hébergeons');
  await pick(page, /Quel type de site/, /Boutique en ligne/);
  await pick(page, /Combien de produits/, /50 à 500/);
  await next(page);

  // 2. Activité
  await expect(stepTitle(page)).toHaveText('Votre activité');
  await pick(page, /secteur/, 'Commerce');
  await form(page).getByLabel(/services ou produits principaux/).fill('Vélos électriques\nRéparation de vélos');
  await pick(page, /Vous travaillez avec/, 'Des particuliers');
  await next(page);

  // 3. Clients : la ville est demandée pour une zone locale.
  await pick(page, /Où sont vos clients/, /Ma ville/);
  await form(page).getByLabel(/Quelles villes/).fill('Namur, Jambes');
  await pick(page, /viennent-ils chez vous/, 'Oui');
  await form(page).getByLabel('Combien de lieux ?').fill('1');
  await pick(page, /fiche Google/, 'Oui');
  await next(page);

  // 4. Deux langues : on demande si le site est traduit.
  await tick(page, /quelles langues/, 'Néerlandais');
  await pick(page, /déjà traduit/, 'En partie');
  await next(page);

  // 5. Objectifs
  await tick(page, /en priorité/, /ventes en ligne/);
  await pick(page, /déjà travaillé votre référencement/, 'Jamais');
  await next(page);

  // 6. Concurrents (facultatif)
  await form(page).getByLabel('Concurrent 1').fill('velos-namur.be');
  await next(page);

  // 7. Mots-clés
  await pick(page, /liste de mots-clés/, /quelques idées/);
  await form(page).getByLabel(/Que taperait un client/).fill('vélo électrique namur');
  await next(page);

  // 8. Contenus, publicité, délais
  await pick(page, /Qui rédige/, /Vous rédigez pour moi/);
  await pick(page, /publicité Google/, /ça m’intéresse/);
  await pick(page, /Quand voulez-vous démarrer/, 'Dès que possible');
  await next(page);

  // 9. Coordonnées, avec le récapitulatif de ce qui sera envoyé.
  await expect(stepTitle(page)).toHaveText('Vos coordonnées');
  await expect(page.getByRole('dialog')).not.toContainText('€');
  const before = await outboxFiles();

  await form(page).getByLabel('Nom et prénom').fill('Marie Dupont');
  await form(page).getByLabel('E-mail').fill('marie@example.be');
  await form(page).getByRole('checkbox', { name: /J'accepte|J’accepte/ }).check();
  await form(page).getByRole('button', { name: 'envoyer ma demande' }).click();

  await expect(page.getByRole('heading', { name: 'Demande envoyée. Merci !' })).toBeVisible();

  // L'équipe reçoit le besoin structuré.
  const added = (await outboxFiles()).filter((f) => !before.includes(f));
  expect(added).toHaveLength(1);
  const mail = await readFile(path.join(OUTBOX, added[0]!), 'utf8');
  expect(mail).toContain('Sujet : Demande SEO : Marie Dupont – Commerce, Ma ville et alentours');
  expect(mail).toContain('Type : Boutique en ligne (50 à 500 produits)');
  expect(mail).toContain('Zone : Ma ville et alentours : Namur, Jambes');
  expect(mail).toContain('Site déjà traduit : En partie');
  expect(mail).toContain('- velos-namur.be');
  expect(mail).toMatch(/À NOTER\n- Site fait ou hébergé ailleurs/);
});

test("une étape incomplète bloque le passage et signale la réponse manquante", async ({ page }) => {
  await openForm(page);
  await next(page);
  await expect(page.locator('#form-status')).toContainText('Quelques réponses manquent');
  await expect(form(page)).toContainText('Indiquez qui a réalisé votre site.');
  await expect(stepTitle(page)).toHaveText('Votre site');

  await pick(page, /Qui a réalisé votre site/, /^capsule corp/);
  await pick(page, /Quel type de site/, 'Site vitrine');
  await next(page);
  await expect(stepTitle(page)).toHaveText('Votre activité');

  // Retour arrière : les réponses sont conservées.
  await form(page).getByRole('button', { name: 'précédent' }).click();
  await expect(form(page).getByRole('radio', { name: 'Site vitrine' })).toBeChecked();
});

test('Échap ferme la modale sans perdre les réponses, et le focus revient au bouton', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('#demande').getByRole('button', { name: 'décrire mon besoin' });
  await trigger.click();
  await expect(stepTitle(page)).toBeFocused();
  await pick(page, /Qui a réalisé votre site/, /^capsule corp/);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(form(page).getByRole('radio', { name: /^capsule corp/ })).toBeChecked();
});
