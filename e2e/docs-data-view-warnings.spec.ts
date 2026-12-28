import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const path = '/components/data-view/DATA-A14-F10/';

// A scan of the whole page takes most of a test's time in WebKit, and more than
// the default limit on a busy machine, so each of the two scans has a slow test
// of its own.
for (const [state, mistake] of [
  ['no warnings', undefined],
  ['a warning in the log', 'unknown option'],
] as const)
  test(`the page with ${state} has no accessibility violations`, async ({
    page,
  }) => {
    test.slow();
    await page.goto(path);
    await expect(page.locator('war-data-view').first()).toContainText('First');
    await expect(page.getByText('0 warnings')).toBeVisible();
    if (mistake) {
      await page.getByLabel('Mistake').selectOption(mistake);
      await expect(
        page.getByRole('log', { name: 'Warnings' }).getByRole('listitem'),
      ).toHaveCount(1);
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

test('each mistake gives one warning, which can be suppressed', async ({
  page,
}) => {
  const consoled: string[] = [];
  page.on('console', (message) => {
    if (message.text().startsWith('WDV-')) consoled.push(message.text());
  });
  await page.goto(path);
  const example = page.locator('war-data-view').first();
  await expect(example).toContainText('First');
  const panel = page.getByRole('log', { name: 'Warnings' });
  await expect(page.getByText('0 warnings')).toBeVisible();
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
  await page.getByLabel('Suppress').selectOption('WDV-W004');
  await expect(page.getByText('0 warnings')).toBeVisible();
  await expect(panel.getByRole('listitem')).toHaveCount(0);
});
