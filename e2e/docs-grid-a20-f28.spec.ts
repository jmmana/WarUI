import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const URL = '/components/grid/GRID-A20-F28/';
const CSV = 'Id,Name,Age\n1,Ada,36\n2,Bo,41\n';

test('browse input loads a CSV and a wrong type is rejected', async ({
  page,
  browserName,
}) => {
  await page.goto(URL);
  const result = page.getByRole('status', { name: 'File drop result' });
  const input = page.locator('input[type=file]');
  await input.setInputFiles({
    name: 'pic.png',
    mimeType: 'image/png',
    buffer: Buffer.from('x'),
  });
  await expect(
    page.getByRole('alert').filter({ hasText: 'not an accepted file type' }),
  ).toBeVisible();
  await expect(result).toContainText('Rejected: type');
  await input.setInputFiles({
    name: 'people.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(CSV),
  });
  await expect(result).toContainText('people.csv: 2 rows inserted');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', '3');
  if (browserName === 'firefox') return;
  expect(
    (
      await new AxeBuilder({ page }).setLegacyMode().analyze()
    ).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});

test('a synthetic drop loads rows and several files are rejected', async ({
  page,
}) => {
  await page.goto(URL);
  const drop = (count: number) =>
    page.locator('[data-war-file-drop]').evaluate(
      (marker, [csv, n]) => {
        const dt = new DataTransfer();
        for (let i = 0; i < Number(n); i++)
          dt.items.add(
            new File([String(csv)], `f${i}.csv`, { type: 'text/csv' }),
          );
        const el = marker.parentElement!;
        el.dispatchEvent(
          new DragEvent('dragenter', {
            dataTransfer: dt,
            bubbles: true,
            cancelable: true,
          }),
        );
        el.dispatchEvent(
          new DragEvent('drop', {
            dataTransfer: dt,
            bubbles: true,
            cancelable: true,
          }),
        );
      },
      [CSV, count] as const,
    );
  await drop(2);
  await expect(
    page.getByRole('alert').filter({ hasText: 'Several files' }),
  ).toBeVisible();
  await drop(1);
  await expect(
    page.getByRole('status', { name: 'File drop result' }),
  ).toContainText('f0.csv: 2 rows inserted');
  await expect(page.getByRole('button', { name: 'Browse files' })).toHaveCount(
    0,
  );
});
