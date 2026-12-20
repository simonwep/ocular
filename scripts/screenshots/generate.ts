import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir } from 'fs/promises';
import { cpus } from 'os';
import { resolve } from 'path';
import type { BrowserContext, BrowserContextOptions, Page } from '@playwright/test';

type Config = {
  name: string;
  contextOptions?: BrowserContextOptions;
  beforePageSetup?: (context: BrowserContext) => Promise<void> | void;
  beforeScreenshot?: (page: Page) => Promise<void> | void;
  beforePageLoad?: (page: Page) => Promise<void> | void;
};

const concurrency = Math.max(1, Math.floor(cpus().length / 2));
const screenSize = { width: 1660, height: 1070 };
const screenshots = resolve(process.cwd(), 'scripts', 'screenshots', 'images');
const url = 'http://localhost:3000/#demo';

const config: Config[] = [
  {
    name: 'ocular-budget-dashboard',
    beforeScreenshot: async (page) => {
      await page.locator('svg text').filter({ hasText: 'Groceries' }).first().waitFor();
    }
  },
  {
    name: 'ocular-yearly-budget-overview',
    beforeScreenshot: async (page) => {
      await page.getByTestId('view-summary').click();
      await page.locator('svg text').filter({ hasText: 'Ending Balance' }).first().waitFor();
    }
  },
  {
    name: 'ocular-all-time-budget-overview',
    beforeScreenshot: async (page) => {
      await page.getByTestId('view-all-time').click();
      await page.locator('svg text').filter({ hasText: 'Income Trend' }).first().waitFor();
    }
  },
  {
    name: 'ocular-annual-budget-planner',
    beforeScreenshot: async (page) => {
      await page.getByTestId('navigation-expenses').click();
      await page.getByTestId('group-0-collapse').click();
      await page.getByTestId('group-1-collapse').click();
      await page.getByTestId('group-2-collapse').click();
      await page.getByTestId('group-3-collapse').click();
      await page.getByTestId('group-5-collapse').click();
      await page.getByTestId('group-4-budget-0-0').focus();
    }
  }
];

const jobs = config.flatMap((options) => (['dark', 'light'] as const).map((theme) => ({ options, theme })));

await mkdir(screenshots, { recursive: true });

const browser = await chromium.launch();
let idx = 0;

const worker = async () => {
  for (;;) {
    const index = idx++;
    if (index >= jobs.length) return;

    const { options, theme } = jobs[index];
    const context = await browser.newContext({
      screen: screenSize,
      reducedMotion: 'reduce',
      storageState: {
        cookies: [],
        origins: [
          {
            origin: new URL(url).origin,
            localStorage: [
              {
                name: 'status-bar/demo-version-dismissed',
                value: 'true'
              }
            ]
          }
        ]
      },
      ...options.contextOptions,
      colorScheme: theme
    });

    await options.beforePageSetup?.(context);
    const page = await context.newPage();
    await page.setViewportSize(screenSize);
    await page.clock.setFixedTime('2024-03-15');

    // Setup page
    await options.beforePageLoad?.(page);
    await page.goto(url);
    await page.addStyleTag({
      content: `html, body, #app { background: transparent !important; }`
    });

    // Take screenshot
    await options.beforeScreenshot?.(page);
    await page.waitForTimeout(250); // Wait for page changes
    const png = await page.screenshot({
      fullPage: true,
      omitBackground: true,
      animations: 'disabled'
    });

    const stem = `${options.name}${theme === 'light' ? '-light' : ''}`;
    for (const width of [screenSize.width, screenSize.width / 2]) {
      const path = resolve(screenshots, `${stem}${width === screenSize.width ? '' : `-${width}`}.webp`);
      await sharp(png).resize({ width }).webp({ quality: 90 }).trim().toFile(path);

      // eslint-disable-next-line no-console
      console.log(`Captured screenshot: ${path}`);
    }
    await context.close();
  }
};

try {
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
} finally {
  await browser.close();
}
