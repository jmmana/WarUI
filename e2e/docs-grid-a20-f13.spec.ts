import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const pagesIn = async (log: import('@playwright/test').Locator) => {
  await expect(log).toContainText('pages=');
  return Number(/pages=(\d+)/u.exec((await log.textContent()) ?? '')?.[1]);
};

test('creates a tagged PDF whose page count follows the fit mode deterministically', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F13/');
  const log = page.getByRole('log', { name: 'PDF export log' });
  await page.getByRole('button', { name: 'Create PDF' }).click();
  await expect(log).toContainText('transactions.pdf application/pdf rows=300');
  await expect(log).toContainText('tagged=true');
  const fitted = await pagesIn(log);
  expect(fitted).toBeGreaterThan(1);
  await expect(page.getByRole('link', { name: 'Open the PDF' })).toHaveAttribute('href', /^blob:/u);

  await page.getByRole('button', { name: 'Create PDF' }).click();
  await expect(log).toContainText(`pages=${fitted} `);

  await page.getByLabel('Fit mode').selectOption('splitColumns');
  await page.getByRole('button', { name: 'Create PDF' }).click();
  expect(await pagesIn(log)).toBeGreaterThan(fitted);
});

test('downloads the PDF with embedded fonts and the chosen page size', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F13/');
  await page.getByLabel('Page size').selectOption('Letter');
  await page.getByLabel('Landscape').check();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('transactions.pdf');
  const text = (await readFile(await download.path())).toString('latin1');
  expect(text.startsWith('%PDF-1.7')).toBe(true);
  expect(text).toContain('/MediaBox [0 0 792 612]');
  expect(text).toContain('/Subtype /CIDFontType2');
  expect(text).toMatch(/\/BaseFont \/[A-Z]{6}\+NotoSansArabic-Regular/u);
  expect(text).toMatch(/\/BaseFont \/[A-Z]{6}\+NotoSansSC-Regular/u);
  expect(text).toContain('/StructTreeRoot');
  expect(text).toContain('<rdf:li xml:lang="x-default">Filtered transactions</rdf:li>');
});
