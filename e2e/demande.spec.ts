import { expect, test } from '@playwright/test';

test('un visiteur compose son devis et envoie sa demande', async ({ page }) => {
  await page.goto('/#devis');

  // Un site fait ailleurs : la condition est affichée et reprise dans le récapitulatif.
  await expect(page.locator('#origin-note')).toContainText('que nous avons réalisés ou que nous hébergeons');
  await expect(page.locator('#demande pre')).toContainText('reprise du site à prévoir');
  await page.getByRole('radio', { name: /^capsule corp/ }).check();
  await expect(page.locator('#demande pre')).toContainText('Réalisé ou hébergé par capsule corp : oui');

  // Une boutique en ligne : la formule conseillée passe au Pack Performance.
  await page.getByRole('radio', { name: /Boutique en ligne/ }).check();
  await expect(page.getByRole('radio', { name: /Pack Performance/ })).toBeChecked();
  const estimation = page.getByRole('complementary', { name: 'Votre estimation' });
  await expect(estimation).toContainText('1 000 €');

  // Deux contenus en plus : 1 000 + 2 × 190.
  await page.getByRole('button', { name: 'Un contenu de plus' }).click();
  await page.getByRole('button', { name: 'Un contenu de plus' }).click();
  await expect(estimation).toContainText('1 380 €');
  await expect(estimation).toContainText('6 contenus publiés par mois');

  const form = page.locator('#demande form');
  await form.getByLabel('Nom et prénom').fill('Marie Dupont');
  await form.getByLabel('E-mail').fill('marie@example.be');
  await expect(page.locator('#demande pre')).toContainText('Mensuel : 1 380 € HT');
  await form.getByRole('checkbox', { name: /J’accepte|J'accepte/ }).check();
  await form.getByRole('button', { name: 'envoyer ma demande' }).click();

  await expect(page.getByRole('heading', { name: 'Demande envoyée. Merci !' })).toBeVisible();
});

test('les erreurs de saisie sont signalées sur le bon champ', async ({ page }) => {
  await page.goto('/#demande');
  const form = page.locator('#demande form');
  await form.getByLabel('Nom et prénom').fill('Marie Dupont');
  await form.getByLabel('E-mail').fill('pas-un-email');
  await form.getByRole('button', { name: 'envoyer ma demande' }).click();

  await expect(page.locator('#form-status')).toContainText('Certains champs sont à corriger');
  await expect(form.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.getByLabel('E-mail')).toBeFocused();
});
