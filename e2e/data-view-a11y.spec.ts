import { expect, test, type Page } from '@playwright/test';
import { build } from 'esbuild';

/** The list bundled as an app builds it: tree shaken, lazy code in its own chunks. */
const files = new Map<string, string>();
let chunk = '';

test.beforeAll(async () => {
  const out = await build({
    entryPoints: ['packages/components/dist/components/data-view/war-data-view.js'],
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    write: false,
    metafile: true,
    logLevel: 'silent',
  });
  for (const file of out.outputFiles) files.set(file.path.split('/').at(-1)!, file.text);
  const [name] = Object.entries(out.metafile.outputs).find(([, output]) =>
    output.entryPoint?.endsWith('data-view/features/a11y.js'),
  )!;
  chunk = name.split('/').at(-1)!;
});

type Code = 'fast' | 'fails' | Promise<void>;

async function mount(page: Page, code: Code = 'fast'): Promise<void> {
  await page.route('**/a11y-app/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1)!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body></body></html>',
      });
    if (name === chunk && code === 'fails') return route.abort();
    if (name === chunk && code !== 'fast') await code;
    return route.fulfill({ contentType: 'text/javascript', body: files.get(name)! });
  });
  await page.goto('/a11y-app/index.html');
  await page.evaluate(async () => {
    await import(/* @vite-ignore */ '/a11y-app/war-data-view.js');
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      a11y: {},
      a11yRole: 'auto',
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
    });
    document.body.append(element);
  });
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');

test('roles, arrows, type-ahead and the shortcut help work in a bundled app', async ({ page }) => {
  await mount(page);
  await expect(page.locator('war-data-view [data-war-container]')).toHaveAttribute('role', 'listbox');
  await rows(page).nth(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(rows(page).nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(rows(page).nth(5)).toBeFocused();
  await page.keyboard.press('?');
  await expect(page.locator('war-data-view [role="dialog"]')).toBeVisible();
});

test('no row is drawn before its roles, when the code is late', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await mount(page, gate);
  await page.waitForTimeout(500);
  await expect(rows(page)).toHaveCount(0);
  release();
  await expect(rows(page)).toHaveCount(6);
  await expect(page.locator('war-data-view [data-war-container]')).toHaveAttribute('role', 'listbox');
});

test('rows still show when the accessibility code cannot download', async ({ page }) => {
  await mount(page, 'fails');
  await expect(rows(page)).toHaveCount(6);
});
