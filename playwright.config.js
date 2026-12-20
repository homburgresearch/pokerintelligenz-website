import { defineConfig, devices } from '@playwright/test';

const PORT = 8080;
const PREFIX = process.env.PATH_PREFIX ?? '/pokerintelligenz-website/';

// Geräte, auf denen jede Seite geprüft wird
const viewports = [
  ['iphone-se', devices['iPhone SE']],
  ['iphone-15', devices['iPhone 15']],
  ['iphone-15-pro-max', devices['iPhone 15 Pro Max']],
  ['ipad-mini', devices['iPad Mini']],
  ['ipad-pro-11-landscape', devices['iPad Pro 11 landscape']],
  ['laptop', { viewport: { width: 1440, height: 900 } }],
  ['desktop', { viewport: { width: 1920, height: 1080 } }],
];

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}${PREFIX}`,
    trace: 'off',
    reducedMotion: 'reduce',
    browserName: 'chromium',
  },
  projects: viewports.map(([name, device]) => ({
    name,
    use: { ...device, browserName: 'chromium', defaultBrowserType: 'chromium' },
  })),
  webServer: {
    command: 'node scripts/serve.js',
    url: `http://localhost:${PORT}${PREFIX}`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT), PATH_PREFIX: PREFIX },
  },
});
