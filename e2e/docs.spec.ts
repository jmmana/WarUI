import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('finds an example from the sidebar search and opens its deep link', async ({
  page,
}) => {
  // The catalogue page has no sidebar any more; a component index page keeps the example navigation.
  await page.goto('/components/fixture/');
  const nav = page.getByRole('navigation', { name: 'Components and examples' });
  await nav.getByRole('searchbox').fill('zzz-no-such-example');
  await expect(nav.getByText('No matching examples.')).toBeVisible();
  await nav.getByRole('searchbox').fill('fixture');
  await nav.getByRole('link', { name: 'Form-associated fixture' }).click();
  await expect(page).toHaveURL(/\/components\/fixture\/fixture-form\/$/);
  await expect(
    page.getByRole('heading', { name: 'Form-associated fixture' }),
  ).toBeVisible();
});

// Kept in its own page session: running axe in the same tab right after the sidebar search
// intermittently crashes Firefox's content process (SIGSEGV, "frame.evaluate: Page crashed").
test.describe('example page', () => {
  // Firefox on Linux CI intermittently loses its content process ("frame.evaluate: Page crashed") during
  // this page's axe scan; it does not reproduce locally. Retried in CI only, so a pass on retry is reported
  // as flaky and stays visible. Root cause: issue #1829.
  test.describe.configure({ retries: process.env.CI ? 2 : 0 });

  test('runs an example with live controls, sources, API and no axe violations', async ({
    page,
    browserName,
  }) => {
    await page.goto('/components/fixture/fixture-form/');
    await page
      .getByRole('textbox', { name: 'Input label' })
      .fill('Custom label');
    await expect(
      page.getByRole('textbox', { name: 'Custom label' }),
    ).toHaveValue('WarUI');
    await page.getByRole('button', { name: 'Reset example' }).click();
    await expect(
      page.getByRole('textbox', { name: 'Fixture value' }),
    ).toHaveValue('WarUI');

    // Layout v2: source is in the Example tab (frameworks with identical code share a tab) and the API is a collapsed panel.
    await page.getByRole('tab', { name: 'Example', exact: true }).click();
    await page.getByRole('tab', { name: /React/ }).click();
    await expect(page.getByRole('tabpanel', { name: /React/ })).toContainText(
      '<WarFixture',
    );
    await page.getByText('API reference', { exact: true }).click();
    await expect(
      page.getByRole('table', { name: 'war-fixture manifest' }),
    ).toContainText('war-change');
    // Axe results do not depend on the engine, and Firefox on Linux crashes in this scan (#1829);
    // Chromium and WebKit still run it.
    if (browserName === 'firefox') return;
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});

test('persists theme, density and direction through navigation', async ({
  page,
}) => {
  await page.goto('/');
  // Layout v2 header: high contrast is a switch and density and direction live in the Display menu.
  await page.getByText('Display', { exact: true }).click();
  await page.getByLabel('High contrast').check();
  await page.getByLabel('Density').selectOption('compact');
  await page.getByLabel('Direction').selectOption('rtl');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-theme',
    'high-contrast',
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-density',
    'compact',
  );
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
