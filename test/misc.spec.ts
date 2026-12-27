import { assertNoErrors } from './utils/assertNoErrors.ts';
import { createNewUserAndLogin } from './utils/tenant.ts';
import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => assertNoErrors(page));

test('Show and dismiss the new version notification', async ({ page }) => {
  await page.route('**/api/meta/version', (route) =>
    route.fulfill({
      json: {
        current: { version: 'v1.0.0', release_date: '2025-01-01T00:00:00Z' },
        latest: {
          version: 'v2.0.0',
          release_date: '2025-02-01T00:00:00Z'
        }
      }
    })
  );

  await createNewUserAndLogin(page);

  const notice = page.getByTestId('new-version-available');
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('A new version of ocular is available');

  const documentationLink = page.getByTestId('new-version-available-link');
  await expect(documentationLink).toHaveText('Go to documentation');
  await expect(documentationLink).toHaveAttribute('href', /ocularbudget\.org/);

  await page.getByTestId('new-version-available-action').click();
  await expect(notice).toBeHidden();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('status-bar/version-dismissed'))).toBe('v2.0.0');

  await page.reload();
  await expect(notice).toBeHidden();
});
