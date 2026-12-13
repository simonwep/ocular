import { assertNoErrors } from './utils/assertNoErrors.ts';
import { expect, test } from '@playwright/test';

const printPages = [
  { path: '/dashboard/summary', name: 'dashboard-summary', readyTestId: 'income-group-0' },
  { path: '/income', name: 'income', readyTestId: 'group-0-budget-0-0' },
  { path: '/expenses', name: 'expenses', readyTestId: 'group-0-budget-0-0' }
];

test.beforeEach(({ page }) => assertNoErrors(page));

for (const { path, name, readyTestId } of printPages) {
  test(`Match ${name} print screenshot`, async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.clock.setFixedTime('2026-06-15T12:00:00');

    await page.goto(`${path}#demo`);
    await expect(page.getByTestId(readyTestId)).toBeVisible();
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}
