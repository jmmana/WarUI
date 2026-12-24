import { expect, test } from '@playwright/test';

test('the styles that arrive with a feature reach the list', async ({ page }) => {
  await page.route('**/styles-page.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  );
  await page.goto('/styles-page.html');
  await page.evaluate(async () => {
    const path = '/packages/components/dist/components/data-view/war-data-view.js';
    await import(/* @vite-ignore */ path);
    const view = document.createElement('war-data-view');
    Object.assign(view, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      mediaField: 'image',
      groupBy: 'team',
      stickyGroupHeaders: true,
      facets: [{ field: 'price', type: 'range', showHistogram: true }],
      data: Array.from({ length: 6 }, (_, id) => ({
        id,
        name: `Item ${id}`,
        team: id % 2 ? 'b' : 'a',
        price: id,
        image: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      })),
    });
    document.body.replaceChildren(view);
  });
  const view = page.locator('war-data-view');
  await expect(view.locator('[part="media"]').first()).toHaveCSS('position', 'relative');
  await expect(view.locator('[part="group-header"]').first()).toHaveCSS('position', 'sticky');
  await expect(view.locator('[part="facet-bar"]').first()).toHaveCSS('flex-grow', '1');
});
