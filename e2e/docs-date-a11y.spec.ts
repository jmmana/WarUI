import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const features = Array.from(
  { length: 28 },
  (_, i) => `DATE-A16-F${String(i + 1).padStart(2, '0')}`,
);

for (const feature of features) {
  test(`${feature} default demo has no axe violations`, async ({ page }) => {
    await page.goto(`/components/date-picker/${feature}/`);
    await expect(
      page.locator('#preview war-date-time-picker').first(),
    ).toBeAttached();
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}
