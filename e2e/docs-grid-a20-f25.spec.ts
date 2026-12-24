import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('streams a server export in chunks with an accessible progress bar', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F25/');
  await page.getByLabel('Server rows').selectOption('20000');
  await page.getByLabel('Chunk size').selectOption('1000');
  await page.getByRole('button', { name: 'Export from server' }).click();
  const status = page.getByRole('status', { name: 'Export status' });
  await expect(status).toContainText('Exported 20,000 rows as CSV', {
    timeout: 30_000,
  });
  await expect(status).toContainText('in this thread');
  const bar = page.getByRole('progressbar', { name: 'Export progress' });
  await expect(bar).toHaveAttribute(
    'aria-valuetext',
    /100%: 20,000 of 20,000 rows/u,
  );
  await expect(page.getByRole('status', { name: 'Memory' })).toContainText(
    /Peak buffered rows: (1,000|2,000) \(chunk size 1,000\)/u,
  );
  await expect(
    page.getByRole('button', { name: 'Save last export' }),
  ).toBeEnabled();
  // The grid stays a real, windowed grid.
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    '501',
  );
  expect(
    (
      await new AxeBuilder({ page }).setLegacyMode().analyze()
    ).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});

test('encodes JSON Lines in the worker', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F25/');
  await page.getByLabel('Format').selectOption('jsonl');
  await page.getByLabel('Server rows').selectOption('20000');
  await page.getByLabel('Use worker').check();
  await page.getByRole('button', { name: 'Export from server' }).click();
  await expect(
    page.getByRole('status', { name: 'Export status' }),
  ).toContainText('Exported 20,000 rows as JSONL', { timeout: 30_000 });
  await expect(
    page.getByRole('status', { name: 'Export status' }),
  ).toContainText('in a worker');
});

test('cancel stops server requests within one chunk', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F25/');
  await page.getByLabel('Server rows').selectOption('2000000');
  await page.getByRole('button', { name: 'Export from server' }).click();
  const cancel = page.getByRole('button', { name: 'Cancel export' });
  await expect(cancel).toBeEnabled();
  const bar = page.getByRole('progressbar', { name: 'Export progress' });
  await expect(bar).toHaveAttribute('aria-valuetext', /rows/u);
  await cancel.focus();
  await page.keyboard.press('Enter');
  const status = page.getByRole('status', { name: 'Export status' });
  await expect(status).toContainText('Export cancelled after');
  const after = (await status.textContent()) ?? '';
  const requests = /after ([\d,]+) server/u.exec(after)?.[1];
  const counter = page
    .locator('.wgd-stat', { hasText: 'Server requests:' })
    .locator('.wgd-value');
  await expect(counter).toHaveText(requests ?? '');
  await page.waitForTimeout(500);
  // No request after the cancel: the counter and the status stay the same.
  await expect(counter).toHaveText(requests ?? '');
  await expect(status).toHaveText(after);
  await expect(cancel).toBeDisabled();
});

test('streams a synthetic CSV import in batches and reports invalid rows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F25/');
  await page.getByRole('button', { name: 'Import synthetic CSV' }).click();
  const status = page.getByRole('status', { name: 'Import status' });
  await expect(status).toContainText(/Imported [\d,]+ rows in \d+ batches/u, {
    timeout: 30_000,
  });
  await expect(status).toContainText('invalid rows skipped (Expected number.');
  const kept = Number(
    /([\d,]+) rows kept/u
      .exec((await status.textContent()) ?? '')?.[1]
      ?.replaceAll(',', ''),
  );
  expect(kept).toBeGreaterThan(20_000);
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    String(kept + 1),
  );
  await expect(
    page.getByRole('progressbar', { name: 'Import progress' }),
  ).toHaveAttribute('aria-valuetext', /rows read/u);
});

test('a worker export leaves no long main-thread task (Chromium Long Tasks API)', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'The Long Tasks API is Chromium-only.');
  await page.goto('/components/grid/GRID-A20-F25/');
  await page.getByLabel('Server rows').selectOption('200000');
  await page.getByLabel('Use worker').check();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const store = globalThis as unknown as { longTasks: number[] };
    store.longTasks = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        store.longTasks.push(entry.duration);
    }).observe({ type: 'longtask' });
  });
  await page.getByRole('button', { name: 'Export from server' }).click();
  await expect(
    page.getByRole('status', { name: 'Export status' }),
  ).toContainText('Exported 200,000 rows', { timeout: 60_000 });
  const longTasks = await page.evaluate(
    () => (globalThis as unknown as { longTasks: number[] }).longTasks,
  );
  expect(longTasks).toEqual([]);
});
