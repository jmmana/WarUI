import { expect, test, type Page } from '@playwright/test';

const ENTRY = '/packages/components/dist/components/data-view/war-data-view.js';
type When = 'attribute' | 'before' | 'after';

/** Mounts the list as an app loads it: the component entry alone, on an empty page. */
async function mount(page: Page, when: When, virtualize: boolean): Promise<void> {
  await page.route('**/group-page.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><body></body></html>',
    }),
  );
  await page.goto('/group-page.html');
  await page.evaluate(
    async ({ path, when, virtualize }) => {
      await import(/* @vite-ignore */ path);
      const element = document.createElement('war-data-view') as HTMLElement &
        Record<string, unknown>;
      element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
      Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, virtualize });
      if (when === 'attribute') element.setAttribute('group-by', 'team');
      if (when === 'before') element['groupBy'] = 'team';
      document.body.append(element);
      element['data'] = Array.from({ length: 6 }, (_, id) => ({
        id,
        name: `Item ${id}`,
        team: id % 2 ? 'blue' : 'green',
      }));
      await element['updateComplete'];
      if (when === 'after') element['groupBy'] = 'team';
    },
    { path: ENTRY, when, virtualize },
  );
}

const headers = (page: Page) => page.locator('war-data-view [part="group-header"]');
const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

for (const when of ['attribute', 'before', 'after'] as const)
  for (const virtualize of [false, true])
    test(`groupBy set as ${when} groups the rows, virtualize ${virtualize}`, async ({ page }) => {
      await mount(page, when, virtualize);
      await expect(headers(page)).toHaveCount(2);
      await expect(rows(page)).toHaveCount(6);
      await headers(page).first().getByRole('button').click();
      await expect(rows(page)).toHaveCount(3);
    });

test('rows still show, ungrouped, when the grouping code cannot download', async ({ page }) => {
  let blocked = 0;
  await page.route('**/data-view/features/local-groups.js*', (route) => {
    blocked++;
    return route.abort();
  });
  await mount(page, 'before', false);
  await expect(rows(page)).toHaveCount(6);
  await expect(headers(page)).toHaveCount(0);
  expect(blocked).toBeGreaterThan(0);
});

for (const when of ['before', 'after'] as const)
  test(`a late grouping chunk moves no row between draws, groupBy ${when} the data`, async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/data-view/features/local-groups.js*', async (route) => {
      await gate;
      await route.continue();
    });
    // Records each distinct set of row positions the browser gets to paint.
    await page.addInitScript(() => {
      const draws: string[] = [];
      Object.assign(window, { draws });
      const sample = (): void => {
        const rows = document.querySelector('war-data-view')?.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-row]');
        const draw = [...(rows ?? [])]
          .map((row) => `${row.dataset['key']}@${Math.round(row.getBoundingClientRect().top)}`)
          .join(' ');
        if (draw && draw !== draws.at(-1)) draws.push(draw);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const draws = () => page.evaluate(() => (window as unknown as { draws: string[] }).draws);
    const mounted = mount(page, when, false);
    if (when === 'after') await expect(rows(page)).toHaveCount(6);
    else await page.waitForTimeout(500);
    expect(await draws()).toHaveLength(when === 'after' ? 1 : 0);
    release();
    await mounted;
    await expect(headers(page)).toHaveCount(2);
    await expect.poll(draws).toHaveLength(when === 'after' ? 2 : 1);
  });
