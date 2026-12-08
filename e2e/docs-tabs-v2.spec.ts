import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const url = '/components/grid/GRID-A01-F01/';

test('Demo is selected by default and the grid is visible', async ({
  page,
}) => {
  await page.goto(url);
  await expect(
    page.getByRole('tab', { name: 'Demo', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('grid').first()).toBeVisible();
  await expect(
    page.getByRole('tabpanel', { name: 'Example', exact: true }),
  ).toBeHidden();
});

test('tabs switch by click and keyboard, remember the choice and write the hash', async ({
  page,
}) => {
  await page.goto(url);
  const example = page.getByRole('tab', { name: 'Example', exact: true });
  await example.click();
  await expect(example).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/#example$/);
  await expect(page.locator('[data-code-viewer] code').first()).toBeVisible();
  await page.reload();
  await page.goto(url);
  await expect(example).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Example', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(
    page.getByRole('tab', { name: 'Demo', exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole('tab', { name: 'Demo', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(example).toHaveAttribute('aria-selected', 'true');
});

test('deep links and aliases pick the tab, and a demo opened hidden still renders', async ({
  page,
}) => {
  await page.goto(`${url}#source`);
  await expect(
    page.getByRole('tab', { name: 'Example', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Demo', exact: true }).click();
  await expect(page.getByRole('grid').first()).toBeVisible();
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  await page.goto(`${url}#preview`);
  await expect(
    page.getByRole('tab', { name: 'Demo', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
});

test('code viewer highlights, numbers lines and copies in the Example tab', async ({
  page,
}) => {
  await page.goto(`${url}#example`);
  await expect(
    page.locator('[data-code-viewer] pre.astro-code').first(),
  ).toBeVisible();
  await expect(page.locator('[data-code-viewer] .line').first()).toBeVisible();
  const tabs = page.locator('[data-source-tabs] [role=tab]');
  if ((await tabs.count()) > 1) {
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  }
  await page.getByRole('button', { name: 'Copy source' }).click();
  await expect(page.locator('[data-copy-status]')).not.toBeEmpty();
});

for (const tab of ['Example', 'Demo']) {
  test(`axe is clean on the ${tab} tab`, async ({ page, browserName }) => {
    test.skip(
      browserName === 'firefox',
      'Firefox crashes in the axe scan (#1829)',
    );
    await page.goto(`${url}#${tab.toLowerCase()}`);
    const results = await new AxeBuilder({ page }).setLegacyMode().analyze();
    expect(
      results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      ),
    ).toEqual([]);
  });
}
