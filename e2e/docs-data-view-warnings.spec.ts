import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('each mistake gives one warning, which can be suppressed', async ({
  page,
}) => {
  const consoled: string[] = [];
  page.on('console', (message) => {
    if (message.text().startsWith('WDV-')) consoled.push(message.text());
  });
  await page.goto('/components/data-view/DATA-A14-F10/');
  const example = page.locator('war-data-view').first();
  await expect(example).toContainText('First');
  const panel = page.getByRole('log', { name: 'Warnings' });
  await expect(page.getByText('0 warnings')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const mistake = page.getByLabel('Mistake');
  const mistakes = [
    ['duplicate column id', 'WDV-W001'],
    ['selection without key', 'WDV-W002'],
    ['negative pageSize', 'WDV-W003'],
    ['unknown option', 'WDV-W004'],
  ];
  for (const [name, code] of mistakes) {
    consoled.length = 0;
    await mistake.selectOption(name!);
    await expect(panel.getByRole('listitem')).toHaveCount(1);
    await expect(
      panel.getByRole('link', { name: `${code} documentation` }),
    ).toBeVisible();
    await expect.poll(() => consoled.length).toBe(1);
  }
  // With an entry in the log.
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel('Suppress').selectOption('WDV-W004');
  await expect(page.getByText('0 warnings')).toBeVisible();
  await expect(panel.getByRole('listitem')).toHaveCount(0);
});
