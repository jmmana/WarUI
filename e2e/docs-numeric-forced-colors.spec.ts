import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('NUME-A07-F09 keeps the disabled field distinct in forced colours', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Forced colours is emulated here only.',
  );
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/components/numeric-text-box/NUME-A07-F09/');
  const demo = page.getByRole('region', { name: 'Live example' });
  const color = (name: string) =>
    demo
      .getByRole('spinbutton', { name })
      .evaluate((node) => getComputedStyle(node).borderTopColor);
  await expect(
    demo.getByRole('spinbutton', { name: 'disabled' }),
  ).toBeVisible();
  expect(await color('disabled')).not.toBe(await color('Amount'));
});
