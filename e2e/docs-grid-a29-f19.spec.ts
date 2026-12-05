import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('each trigger emits one typed event with redacted values', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F19/');
  const log = page.getByRole('log', { name: 'Security event console' });
  await expect(log).toHaveAttribute('tabindex', '0');
  await page.getByRole('button', { name: 'Block URL' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await expect(log).toContainText('url-blocked');
  await expect(log).toContainText('"redacted":true');
  await page.getByRole('button', { name: 'Reveal sensitive value' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(2);
  await expect(log).toContainText('sensitive-reveal');
  await expect(log).not.toContainText('123-45-6789');
  await expect(log).not.toContainText('javascript:alert');
});

test('redactValues off shows the raw value', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F19/');
  await page.getByLabel('redactValues').uncheck();
  await page.getByRole('button', { name: 'Reveal sensitive value' }).click();
  await expect(page.getByRole('log')).toContainText('123-45-6789');
});

test('severity filter hides lower severities', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F19/');
  await page.getByLabel('Minimum severity').selectOption('critical');
  await page.getByRole('button', { name: 'Block URL' }).click();
  await expect(page.getByRole('log').getByRole('listitem')).toHaveCount(0);
});
