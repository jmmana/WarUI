import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

async function demo(page: Page, feature: string) {
  await page.goto(`/components/empty-state/EMPT-A08-${feature}/`);
  return page.getByRole('region', { name: 'Live example' });
}

test('loads the standalone script with no package resolver', async ({
  page,
}) => {
  await page.route('**/standalone-empty-state', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<war-empty-state type="first-use" tone="warning"><h2 slot="title">No reports</h2></war-empty-state>',
    }),
  );
  await page.goto('/standalone-empty-state');
  await expect(page.getByRole('heading', { name: 'No reports' })).toBeVisible();
  await page.addScriptTag({
    type: 'module',
    url: '/assets/war-empty-state.mjs',
  });
  await expect(page.getByRole('heading', { name: 'No reports' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create item' })).toBeVisible();
  await expect(page.locator('war-empty-state')).toHaveJSProperty(
    'tone',
    'warning',
  );
});

for (const [feature, label, heading] of [
  ['F02', 'React state', 'Ready to create'],
  ['F03', 'Angular state', 'Ready to create'],
  ['F04', 'Vue store', 'Ready to create'],
  ['F05', 'Model title', 'Ready to create'],
] as const) {
  test(`${label} updates from a real action`, async ({ page }) => {
    const preview = await demo(page, feature);
    await expect(preview.getByRole('heading', { name: heading })).toBeVisible();
    await preview.getByRole('button', { name: 'Create item' }).click();
    await expect(preview.getByLabel(label)).toContainText('create', {
      ignoreCase: false,
    });
    await expect(
      preview.getByRole('heading', { name: 'create', exact: true }),
    ).toBeVisible();
  });
}

test('updates form state and restores the default after the clear action', async ({
  page,
}) => {
  const preview = await demo(page, 'F06');
  const query = preview.getByRole('searchbox', { name: 'Search query' });
  await query.fill('New condition');
  await expect(preview.getByLabel('Dirty state')).toHaveText('Dirty');
  await preview.getByRole('button', { name: 'Clear filters' }).click();
  await expect(query).toHaveValue('');
  await expect(preview.getByLabel('Dirty state')).toHaveText('Clean');
});

test('keeps localized light DOM content across upgrade', async ({ page }) => {
  const preview = await demo(page, 'F07');
  await page.getByLabel('Locale').selectOption('fr');
  await expect(
    preview.getByRole('heading', { name: 'Aucun résultat' }),
  ).toHaveCount(2);
  await expect(preview.getByLabel('Content comparison')).toHaveText(
    'Content matches',
  );
});

test('explores typed event details', async ({ page }) => {
  const preview = await demo(page, 'F08');
  await page.locator('select[name=event]').selectOption('war-hide');
  await preview.getByRole('button', { name: 'Toggle visibility' }).click();
  await expect(preview.getByLabel('Event type')).toHaveText(
    'CustomEvent<WarEmptyStateVisibilityDetail>',
  );
  await expect(preview.getByLabel('Event detail')).toHaveText(
    '{"state":"empty"}',
  );
});

test('round-trips both adapter shapes', async ({ page }) => {
  const preview = await demo(page, 'F09');
  await expect(preview.getByLabel('Round-tripped data')).toHaveText('[]');
  await page.getByLabel('Adapter').selectOption('response');
  await expect(preview.getByLabel('Round-tripped data')).toHaveText(
    '{"page":1,"results":{"rows":[]}}',
  );
});

test('moves a prefixed element between containers', async ({ page }) => {
  const preview = await demo(page, 'F10');
  await expect(
    preview
      .getByRole('region', { name: 'First container' })
      .getByRole('heading', { name: 'Alternate app' }),
  ).toBeVisible();
  await preview.getByRole('button', { name: 'Move alternate view' }).click();
  await expect(
    preview
      .getByRole('region', { name: 'Second container' })
      .getByRole('heading', { name: 'Alternate app' }),
  ).toBeVisible();
});

test('reports standalone module bytes and the optional helper entry', async ({
  page,
}) => {
  const preview = await demo(page, 'F11');
  await expect(preview.getByLabel('Module size')).toHaveText(
    /Standalone module [\d,]+ bytes/,
  );
  await page.getByLabel('Include the adapter module').check();
  await expect(preview.getByLabel('Module size')).toHaveText(
    /framework utilities entry [\d,]+ bytes/,
  );
});

test('logs public helper outcomes', async ({ page }) => {
  const preview = await demo(page, 'F12');
  await expect(preview.getByLabel('Helper log')).toHaveText(
    'State: no-results',
  );
  await page.locator('select[name=helper]').selectOption('interact');
  await expect(preview.getByLabel('Helper log')).toHaveText(
    '{"action":"custom","source":"user"}',
  );
});
