import { defineConfig, devices } from '@playwright/test';

try {
  process.loadEnvFile();
} catch (_) {
  /* empty */
}

export default defineConfig({
  testDir: './test',
  outputDir: './test-results',
  snapshotPathTemplate: '{testDir}/_{testFilePath}.snapshots/{arg}-{projectName}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.1
    }
  },
  projects: [
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        contextOptions: { reducedMotion: 'reduce', serviceWorkers: 'block' }
      }
    }
  ],
  webServer: {
    command: 'pnpm preview',
    url: 'http://localhost:3000',
    timeout: 30 * 1000,
    reuseExistingServer: true
  },
  use: {
    baseURL: 'http://localhost:3000',
    video: 'retain-on-failure'
  }
});
