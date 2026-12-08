import { defineConfig } from '@playwright/test';
/** Public pages use a separate port so owner-only localhost:4180 samples stay isolated. */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results-marketing',
  workers: 1,
  use: { headless: true, channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    {
      name: 'public',
      testMatch: 'local-browser/marketing-components.spec.ts',
      use: { baseURL: 'http://localhost:4186' },
    },
    {
      name: 'branding',
      testMatch: 'local-browser/marketing-brand.spec.ts',
      use: { baseURL: 'http://localhost:4180' },
    },
  ],
  webServer: {
    command:
      'node node_modules/vite/bin/vite.js --mode test --host localhost --port 4186 --strictPort',
    url: 'http://localhost:4186',
    reuseExistingServer: false,
  },
});
