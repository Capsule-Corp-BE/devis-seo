import { defineConfig, devices } from '@playwright/test';

// Port par défaut de `pnpm dev` : en local, un serveur déjà lancé est réutilisé (Next refuse deux `next dev` dans le même dossier).
const port = 3000;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Serveur de développement sans SMTP : les demandes sont écrites dans mail-outbox/.
  webServer: {
    command: `pnpm exec next dev --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { SMTP_HOST: '' },
  },
});
