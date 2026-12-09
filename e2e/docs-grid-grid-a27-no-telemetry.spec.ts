import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const pages = Array.from(
  { length: 20 },
  (_, i) => `GRID-A27-F${String(i + 1).padStart(2, '0')}`,
);

test('every A27 demo page makes only same-origin requests', async ({
  page,
}) => {
  const origins = new Set<string>();
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol === 'http:' || url.protocol === 'https:')
      origins.add(url.origin);
  });
  for (const id of pages) {
    const response = await page.goto(`/components/grid/${id}/`);
    if (response && response.status() === 404) continue;
    await expect(page.getByRole('grid').first()).toBeVisible();
    for (const button of await page.getByRole('button').all()) {
      const name = (await button.textContent()) ?? '';
      if (
        /call|translate|run|apply|preview|export|read|request|client/i.test(
          name,
        )
      )
        await button.click({ timeout: 2000 }).catch(() => undefined);
    }
  }
  expect([...origins]).toEqual(['http://127.0.0.1:4321']);
});
