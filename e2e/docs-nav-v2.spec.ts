import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const old = '/components/grid/GRID-A01-F01/';
const numbered = '/components/grid/WarGrid-001-0001/';

test('the numbered URL is a full page and the old URL keeps its id hooks', async ({
  page,
}) => {
  await page.goto(numbered);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Headless grid instance',
  );
  await expect(page.locator('[data-feature-id]')).toHaveAttribute(
    'data-feature-id',
    'GRID-A01-F01',
  );
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://warui.warlockcode.com' + numbered,
  );
  await page.goto(old);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://warui.warlockcode.com' + numbered,
  );
  await expect(page.locator('.sidenav a[aria-current=page]')).toHaveAttribute(
    'href',
    numbered,
  );
});

for (const [name, press] of [
  ['slash', '/'],
  ['Ctrl+K', 'Control+k'],
] as const) {
  test(`${name} opens search, which finds features in other areas by number`, async ({
    page,
  }) => {
    await page.goto(old);
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press(press);
    const box = page.getByRole('combobox', {
      name: 'Search components and features',
    });
    await expect(box).toBeFocused();
    await box.fill('WarGrid-001-0109');
    const option = page.getByRole('dialog').getByRole('option').first();
    await expect(option).toContainText('WarGrid-001-0109');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/WarGrid-001-0109\/$/);
  });
}

test('search matches numbers and names across areas and Escape closes', async ({
  page,
}) => {
  await page.goto(old);
  await page.getByRole('button', { name: /Search/ }).click();
  const box = page.getByRole('dialog').getByRole('combobox');
  for (const query of ['0001', 'c001', 'c001-0109']) {
    await box.fill(query);
    await expect(
      page.getByRole('dialog').getByRole('option').first(),
    ).toBeVisible();
  }
  await box.fill('virtualization');
  await expect(
    page.getByRole('dialog').getByRole('option').first(),
  ).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-activedescendant', /sd-opt-/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('version selector points at Stable and Next', async ({ page }) => {
  await page.goto(old);
  const select = page.getByLabel('Version');
  await expect(select.locator('option')).toHaveText([
    'Stable (main)',
    'Next (develop)',
  ]);
  await expect(select.locator('option').first()).toHaveAttribute(
    'value',
    'https://warui.warlockcode.com',
  );
});

test.describe('mobile drawer', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('opens, traps content as inert, closes on Escape and keeps axe clean', async ({
    page,
    browserName,
  }) => {
    await page.goto(old);
    const toggle = page.getByRole('button', {
      name: 'Features and navigation',
    });
    await expect(page.locator('.sidenav')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.sidenav')).toBeVisible();
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    if (browserName !== 'firefox') {
      const results = await new AxeBuilder({ page }).setLegacyMode().analyze();
      expect(
        results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        ),
      ).toEqual([]);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.sidenav')).toBeHidden();
    await expect(toggle).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
});
