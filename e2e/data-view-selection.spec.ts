import { expect, test, type Page } from '@playwright/test';
import { build } from 'esbuild';

/** The list bundled as an app builds it: tree shaken, lazy code in its own chunks. */
const files = new Map<string, string>();
let selectionChunk = '';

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
    output.entryPoint?.endsWith('data-view/features/selection.js'),
  )!;
  selectionChunk = name.split('/').at(-1)!;
});

type Code = 'fast' | 'fails' | Promise<void>;

async function mount(page: Page, props: Record<string, unknown>, code: Code = 'fast'): Promise<void> {
  await page.route('**/selection-app/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1)!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body></body></html>',
      });
    if (name === selectionChunk && code === 'fails') return route.abort();
    if (name === selectionChunk && code !== 'fast') await code;
    return route.fulfill({ contentType: 'text/javascript', body: files.get(name)! });
  });
  await page.goto('/selection-app/index.html');
  await page.evaluate(async (props) => {
    await import(/* @vite-ignore */ '/selection-app/war-data-view.js');
    const element = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown>;
    element.style.cssText = 'display:block;width:600px;height:500px;overflow:auto';
    Object.assign(element, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
      ...props,
    });
    document.body.append(element);
  }, props);
}

const rows = (page: Page) => page.locator('war-data-view [data-war-row]');
const selected = (page: Page) =>
  page.evaluate(
    () => (document.querySelector('war-data-view') as HTMLElement & { selectedKeys: number[] }).selectedKeys,
  );

test('click, modifiers and the keyboard select in a bundled app', async ({ page }) => {
  await mount(page, { selectionOptions: {} });
  await rows(page).nth(1).click();
  expect(await selected(page)).toEqual([1]);
  await rows(page).nth(3).click({ modifiers: ['Shift'] });
  expect(await selected(page)).toEqual([1, 2, 3]);
  await page.keyboard.press('Escape');
  expect(await selected(page)).toEqual([]);
  await rows(page).nth(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(rows(page).nth(1)).toBeFocused();
  await expect(rows(page).nth(1)).toHaveAttribute('tabindex', '0');
  await page.keyboard.press(' ');
  expect(await selected(page)).toEqual([1]);
  await page.keyboard.press('ControlOrMeta+a');
  expect(await selected(page)).toHaveLength(6);
});

test('a checkbox list shows no control before its code arrives', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await mount(page, { selectionMode: 'checkbox', selectionOptions: {} }, gate);
  await page.waitForTimeout(500);
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator('war-data-view input[type="checkbox"]')).toHaveCount(0);
  release();
  await expect(rows(page)).toHaveCount(6);
  await page.locator('war-data-view [data-war-row] input[type="checkbox"]').nth(2).check();
  expect(await selected(page)).toEqual([2]);
});

test('rows still show when the selection code cannot download', async ({ page }) => {
  await mount(page, { selectionMode: 'checkbox', selectionOptions: {} }, 'fails');
  await expect(rows(page)).toHaveCount(6);
  await expect(page.locator('war-data-view input[type="checkbox"]')).toHaveCount(0);
});
