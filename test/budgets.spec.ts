import { assertNoErrors } from './utils/assertNoErrors.ts';
import { createNewUserAndLogin } from './utils/tenant.ts';
import { test, expect } from '@playwright/test';

test.beforeEach(({ page }) => assertNoErrors(page));

test('Show correct budget group totals and averages', async ({ page }) => {
  await page.goto('/income');

  // Validate column sums
  await page.getByTestId('group-0-budget-0-0').fill('1000');
  await page.getByTestId('group-0-budget-1-0').fill('200');
  await page.getByTestId('group-0-budget-1-0').blur();
  await expect(page.getByTestId('group-0-month-0-total')).toContainText('€1,200');

  await page.getByTestId('group-1-budget-0-0').fill('500');
  await page.getByTestId('group-1-budget-1-0').fill('100');
  await page.getByTestId('group-1-budget-1-0').blur();
  await expect(page.getByTestId('group-1-month-0-total')).toContainText('€600');
  await expect(page.getByTestId('month-0-total')).toContainText('€1,800');
  await expect(page.getByTestId('income-amount')).toContainText('€1,800');

  await page.getByTestId('group-1-budget-1-1').fill('100');
  await page.getByTestId('group-1-budget-1-1').blur();
  await expect(page.getByTestId('month-0-total')).toContainText('€1,800');
  await expect(page.getByTestId('income-amount')).toContainText('€1,900');

  // Validate row sums and averages
  await page.getByTestId('group-0-budget-0-1').fill('500');
  await page.getByTestId('group-0-budget-0-1').blur();
  await expect(page.getByTestId('group-0-budget-0-total')).toContainText('€1,500');
  await expect(page.getByTestId('group-0-budget-0-average')).toContainText('€125');
});

test('Evaluate expressions correctly without errors', async ({ page }) => {
  await page.goto('/income');

  // Simple expressions
  await page.getByTestId('group-0-budget-0-0').fill('1000 * 2000');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('2,000,000');

  await page.getByTestId('group-0-budget-0-0').fill('1000 + 2000');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('3,000');

  await page.getByTestId('group-0-budget-0-0').fill('500 - 50');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('450');

  await page.getByTestId('group-0-budget-0-0').fill('-50');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('-50');

  await page.getByTestId('group-0-budget-0-0').fill('50 - 100');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('-50');

  // Support comma and dot notation
  await page.getByTestId('group-0-budget-0-0').fill('1,000 + 2.000');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,002');

  // Support parentheses
  await page.getByTestId('group-0-budget-0-0').fill('(1000 + 2000) * 2');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('6,000');

  // Do nothing if invalid
  await page.getByTestId('group-0-budget-0-0').fill('1000 + 2000 *');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1000 + 2000 *');

  await page.getByTestId('group-0-budget-0-0').fill('');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('');

  await page.getByTestId('group-0-budget-0-0').fill('   ');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('');
});

test('Evaluate expressions typed with the keyboard', async ({ page }) => {
  await page.goto('/income');

  // Type instead of fill, as fill() sets the value without emitting key events
  await page.getByTestId('group-0-budget-0-0').pressSequentially('500-120');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('380');

  await page.getByTestId('group-0-budget-0-0').press('ControlOrMeta+a');
  await page.getByTestId('group-0-budget-0-0').pressSequentially('1000 - 250 - 50');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('700');
});

test('Localizes numbers and parse them correctly', async ({ page }) => {
  await page.goto('/income');

  // Test for english
  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-en').click();
  await page.keyboard.press('Escape');

  await page.getByTestId('group-0-budget-0-0').fill('1.5 * 30,000');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('45,000');

  // Test for german
  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de').click();
  await page.keyboard.press('Escape');

  await page.getByTestId('group-0-budget-0-0').fill('1,5 * 30.000');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('45.000');

  // Test for italian
  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-it').click();
  await page.keyboard.press('Escape');

  await page.getByTestId('group-0-budget-0-0').fill('1,5 + 1,5');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('3');
});

test('Keep numbers correctly localized between languages', async ({ page }) => {
  await page.goto('/income');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-de').click();
  await page.keyboard.press('Escape');

  await page.getByTestId('group-0-budget-0-0').fill('1,,,,5');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,,,,5');

  await page.getByTestId('group-0-budget-0-0').focus();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('1,,,,5');

  await page.getByTestId('group-0-budget-0-0').fill('1,5 + 30');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('31,5');

  await page.getByTestId('group-0-budget-0-0').focus();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('31,5');

  await page.getByTestId('navigation-settings').click();
  await page.getByTestId('change-locale').click();
  await page.getByTestId('change-locale-en').click();
  await page.keyboard.press('Escape');

  await page.getByTestId('group-0-budget-0-0').focus();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('31.5');

  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(page.getByTestId('group-0-budget-0-0')).toHaveValue('31.5');
});

test('Navigate budgets using the keyboard', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await page.getByTestId('group-0-budget-1-0').focus();
  await page.keyboard.down('Shift');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('group-0-budget-1-1')).toBeFocused();

  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('group-0-budget-1-11')).toBeFocused();

  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByTestId('group-0-budget-0-11')).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('group-1-budget-2-11')).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('group-1-budget-2-11')).toBeFocused();
});

test('Collapse budget groups', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await page.getByTestId('toggle-allow-delete').click();
  await page.getByTestId('add-budget-group').click();

  await page.getByTestId('group-1-delete-2').click();
  await page.getByTestId('group-1-delete-1').click();
  await page.getByTestId('group-2-delete-0').click();

  await page.getByTestId('group-0-collapse').click();
  await page.getByTestId('group-1-collapse').click();
  await page.getByTestId('group-2-collapse').click();

  await expect(page.getByTestId('group-0-placeholder')).toContainText(/3 budget groups/);
  await expect(page.getByTestId('group-1-placeholder')).toContainText(/One budget group/);
  await expect(page.getByTestId('group-2-placeholder')).toContainText(/No budget groups/);
});

test('Undo destructive actions', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await expect(page.getByTestId('undo-button')).toBeHidden();
  await expect(page.getByTestId('income-amount')).toHaveText('€108,600');

  await page.getByTestId('toggle-allow-delete').click();
  await page.getByTestId('group-1-delete').click();
  await expect(page.getByTestId('group-1-name')).toBeHidden();
  await expect(page.getByTestId('income-amount')).toHaveText('€99,000');

  await page.getByTestId('group-0-delete-1').click();
  await expect(page.getByTestId('group-0-budget-1-name')).toHaveValue('Other');
  await expect(page.getByTestId('group-0-budget-2-name')).toBeHidden();
  await expect(page.getByTestId('income-amount')).toHaveText('€96,000');

  await page.getByTestId('undo-button').click();
  await expect(page.getByTestId('group-0-budget-1-name')).toHaveValue('Bonus');
  await expect(page.getByTestId('group-0-budget-2-name')).toHaveValue('Other');
  await expect(page.getByTestId('income-amount')).toHaveText('€99,000');

  await page.getByTestId('undo-button').click();
  await expect(page.getByTestId('group-1-name')).toBeVisible();
  await expect(page.getByTestId('income-amount')).toHaveText('€108,600');
  await expect(page.getByTestId('undo-button')).toBeHidden();
});

test('Block undo after state is modified', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await expect(page.getByTestId('undo-button')).toBeHidden();
  await expect(page.getByTestId('income-amount')).toHaveText('€108,600');

  await page.getByTestId('toggle-allow-delete').click();
  await page.getByTestId('group-1-delete').click();
  await expect(page.getByTestId('group-1-name')).toBeHidden();
  await expect(page.getByTestId('income-amount')).toHaveText('€99,000');

  await page.getByTestId('group-0-delete-1').click();
  await expect(page.getByTestId('undo-button')).toBeVisible();

  await page.getByTestId('group-0-budget-0-6').fill('1000');
  await page.getByTestId('group-0-budget-0-6').blur();
  await expect(page.getByTestId('undo-button')).toBeHidden();
});

test('Undo a copy-paste action', async ({ page }) => {
  await page.goto('/#demo');
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€41,817');

  await page.getByTestId('prev-year').click();
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€43,831');

  await page.getByTestId('navigation-tools-menu').click();
  await page.getByTestId('copy-paste-data').click();
  await page.getByTestId('target-year').click();
  await page.getByTestId(`target-year-${new Date().getFullYear() - 1}`).click();
  await page.getByTestId('transfer-data').click();
  await expect(page.getByTestId('transfer-data')).toBeHidden();
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€41,817');

  await page.getByTestId('undo-button').click();
  await expect(page.getByTestId('undo-button')).toBeHidden();
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€43,831');

  await page.getByTestId('next-year').click();
  await expect(page.getByTestId('ending-balance-value')).toHaveText('€41,817');
});

test('Drag and drop a budget into another group', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await expect(page.getByTestId('group-0-total')).toHaveText('€99,000');
  await expect(page.getByTestId('group-1-total')).toHaveText('€9,600');

  await page.getByTestId('group-0-budget-1-dragger').dragTo(page.getByTestId('group-1-budget-1-dragger'));
  await expect(page.getByTestId('group-0-total')).toHaveText('€96,000');
  await expect(page.getByTestId('group-1-total')).toHaveText('€12,600');
});

test('Re-order a budget group', async ({ page }) => {
  await page.goto('/#demo');
  await page.getByTestId('navigation-income').click();
  await expect(page.getByTestId('group-0-name')).toHaveValue('Wages');
  await expect(page.getByTestId('group-1-name')).toHaveValue('Other');

  await page.getByTestId('group-1-dragger').dragTo(page.getByTestId('group-0-dragger'));
  await expect(page.getByTestId('group-0-name')).toHaveValue('Other');
  await expect(page.getByTestId('group-1-name')).toHaveValue('Wages');
});

test('Sync budget changes between logged-in tabs', async ({ page, context }) => {
  await createNewUserAndLogin(page);

  const secondPage = await context.newPage();
  assertNoErrors(secondPage);

  await secondPage.goto('/');
  await expect(secondPage.getByTestId('navigation-cloud')).toHaveAttribute('data-status', 'authenticated');

  await page.getByTestId('navigation-income').click();
  await secondPage.getByTestId('navigation-income').click();

  await page.getByTestId('group-0-budget-0-0').fill('1234');
  await page.getByTestId('group-0-budget-0-0').blur();
  await expect(secondPage.getByTestId('group-0-budget-0-0')).toHaveValue('1,234');

  await secondPage.getByTestId('group-0-budget-0-1').fill('250');
  await secondPage.getByTestId('group-0-budget-0-1').blur();
  await expect(page.getByTestId('group-0-budget-0-1')).toHaveValue('250');
});
