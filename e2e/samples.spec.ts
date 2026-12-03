import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = {
  HTML: '/apps/samples/html/',
  React: '/apps/samples/react/',
  Angular: '/apps/samples/angular/',
  Vue: '/apps/samples/vue/',
  'Blazor Server': 'http://127.0.0.1:5181/',
  'Blazor WebAssembly': 'http://127.0.0.1:5182/',
};

for (const [sample, route] of Object.entries(routes)) {
  test(`${sample} renders accessible buttons and submits the form`, async ({
    page,
  }) => {
    // Blazor WebAssembly downloads its runtime on a cold start.
    test.setTimeout(60_000);
    await page.goto(route);
    await expect(page.getByRole('button', { name: 'Saving' })).toBeDisabled({
      timeout: 30_000,
    });
    await expect(
      page.getByRole('button', { name: 'More options' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(
      page.getByRole('status', { name: 'Submitted value' }),
    ).toHaveText('save');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('Next.js renders WarButton in the server response', async ({
  request,
}) => {
  const response = await request.get('http://127.0.0.1:5183/');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toMatch(
    /<war-button\b[^>]*>Save<\/war-button>/,
  );
});

test('Angular SSR renders WarButton without a browser', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, [
    'apps/samples/angular/ssr.js',
  ]);
  expect(stdout).toMatch(/<war-button\b[^>]*>Save<\/war-button>/);
});

test('Blazor prerenders WarButton in the server response', async ({
  request,
}) => {
  const response = await request.get('http://127.0.0.1:5181/');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toMatch(
    /<war-button\b[^>]*>\s*Save\s*<\/war-button>/,
  );
});
