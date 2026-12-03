import { assertNoErrors } from './utils/assertNoErrors.ts';
import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => assertNoErrors(page));

test('Change the locale', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('current-year-text')).toContainText('Annual budget for');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de').click();
  await expect(page.getByTestId('current-year-text')).toContainText('Jährliches Budget für');
});

test('Support german variants', async ({ page }) => {
  await page.goto('/#demo');
  await expect(page.getByTestId('income-value')).toContainText('108,600');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de-ch').click();
  await expect(page.getByTestId('income-value')).toContainText("108'600");
});

test('Change the currency and apply correct locale format', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('income-value')).toHaveText('€0');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-currency').click();
  await page.getByTestId('change-currency-USD').click();
  await expect(page.getByTestId('income-value')).toHaveText('$0');

  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de').click();
  await expect(page.getByTestId('income-value')).toHaveText('0 $');
});

test('Change the starting month and show correct labels', async ({ page }) => {
  const currentYear = new Date().getFullYear();
  await page.clock.setFixedTime(new Date(`${currentYear}-03-15`));

  await page.goto('/income');
  await expect(page.getByTestId('month-0-name')).toHaveText('January');
  await expect(page.getByTestId('current-year')).toContainText(String(currentYear));
  await expect(page.getByTestId('month-11-name')).toHaveText('December');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-month-offset').click();
  await page.getByTestId('change-month-offset-2').click();
  await expect(page.getByTestId('current-year')).toContainText(`${currentYear} - ${currentYear + 1}`);
  await expect(page.getByTestId('month-0-name')).toHaveText('March');
  await expect(page.getByTestId('month-11-name')).toHaveText('February');

  await page.keyboard.press('Escape');
  await page.getByTestId('navigation-dashboard').click();
  await expect(page.getByTestId('remaining-balance-title')).toHaveText(
    `Remaining Balance until March ${currentYear + 1}`
  );

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-month-offset').click();
  await page.getByTestId('change-month-offset-0').click();
  await expect(page.getByTestId('remaining-balance-title')).toHaveText(`Remaining Balance until ${currentYear + 1}`);
});

test('Show correct ending balance when using a monthly offset', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-09-26T18:13:50.628Z'));
  await page.goto('/#demo');

  await expect(page.getByTestId('remaining-balance-value')).toHaveText('€9,253');
  await expect(page.getByTestId('remaining-balance-sub')).toHaveText('22%');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-month-offset').click();
  await page.getByTestId('change-month-offset-2').click();
  await expect(page.getByTestId('remaining-balance-value')).toHaveText('€17,605');
  await expect(page.getByTestId('remaining-balance-sub')).toHaveText('42%');

  await page.getByTestId('change-month-offset').click();
  await page.getByTestId('change-month-offset-4').click();
  await expect(page.getByTestId('remaining-balance-value')).toHaveText('€23,612');
  await expect(page.getByTestId('remaining-balance-sub')).toHaveText('56%');
});

test('Carry over net-savings to next year', async ({ page }) => {
  const currentYear = new Date().getFullYear();

  await page.goto('/#demo');
  await page.getByTestId('navigation-change-year').click();
  await page.getByTestId(`navigation-change-year-${currentYear + 1}`).click();
  await expect(page.getByTestId('income-sub')).toBeHidden();
  await expect(page.getByTestId('income-value')).toHaveText('€0');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€0');

  await page.getByTestId('navigation-change-year').click();
  await page.getByTestId(`navigation-change-year-${currentYear}`).click();
  await expect(page.getByTestId('income-sub')).toBeHidden();
  await expect(page.getByTestId('income-value')).toHaveText('€108,600');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€41,817');

  await page.getByTestId('navigation-change-year').click();
  await page.getByTestId(`navigation-change-year-${currentYear - 1}`).click();
  await expect(page.getByTestId('income-sub')).toBeHidden();
  await expect(page.getByTestId('income-value')).toHaveText('€97,800');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€43,831');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('carry-over-net-savings').check();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('income-sub')).toBeHidden();
  await expect(page.getByTestId('income-value')).toHaveText('€97,800');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€43,831');

  await page.getByTestId('navigation-change-year').click();
  await page.getByTestId(`navigation-change-year-${currentYear}`).click();
  await expect(page.getByTestId('income-sub')).toHaveText('€43,831');
  await expect(page.getByTestId('income-value')).toHaveText('€152,431');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€85,648');

  await page.getByTestId('navigation-change-year').click();
  await page.getByTestId(`navigation-change-year-${currentYear + 1}`).click();
  await expect(page.getByTestId('income-sub')).toHaveText('€85,648');
  await expect(page.getByTestId('income-value')).toHaveText('€85,648');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€85,648');
});

test('Switch number separators and round correctly', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('navigation-income').click();
  await page.getByTestId('group-0-budget-0-0').fill('1234.56');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,234.56');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('switch-number-separators').check();
  await page.getByTestId('close-dialog').click();
  await expect(page.getByTestId('close-dialog')).toBeHidden();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1.234,56');

  await page.getByTestId('group-0-budget-0-0').focus();
  await page.getByTestId('group-0-budget-0-0').fill('1,236');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,24');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de').click();
  await page.getByTestId('close-dialog').click();
  await expect(page.getByTestId('close-dialog')).toBeHidden();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1.24');

  await page.getByTestId('group-0-budget-0-0').focus();
  await page.getByTestId('group-0-budget-0-0').fill('1,236');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,236');
});
