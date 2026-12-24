/**
 * The keys, the tour and the announcements of `war-geo-map` as an app gets
 * them: bundled from its own entry, minified, lazy code in separate chunks,
 * by esbuild and by Vite.
 */
import { expect, test, type Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

type GeoMap =
  import('../packages/components/src/components/geo-map/war-geo-map.js').WarGeoMap;

const ENTRY = 'packages/components/dist/components/geo-map/war-geo-map.js';

async function loadEsbuildApp() {
  const out = await buildWithEsbuild({
    entryPoints: [ENTRY],
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    write: false,
    logLevel: 'silent',
  });
  return new Map(
    out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text]),
  );
}

interface Built {
  fileName: string;
  code?: string;
  isEntry?: boolean;
}

async function loadViteApp() {
  const result = await buildWithVite({
    configFile: false,
    base: './',
    logLevel: 'silent',
    build: {
      write: false,
      modulePreload: false,
      rollupOptions: { input: ENTRY, preserveEntrySignatures: false },
    },
  });
  const [{ output }] = [result].flat() as unknown as [{ output: Built[] }];
  const files = new Map(
    output.flatMap((file) =>
      file.code === undefined ? [] : [[file.fileName, file.code] as const],
    ),
  );
  files.set(
    'war-geo-map.js',
    `import './${output.find((file) => file.isEntry)!.fileName}';`,
  );
  return files;
}

const square = (west: number) => [
  [
    [west, 0],
    [west + 10, 0],
    [west + 10, 10],
    [west, 10],
    [west, 0],
  ],
];

const REGIONS = {
  type: 'FeatureCollection',
  features: ['a', 'b', 'c'].map((id, at) => ({
    type: 'Feature',
    id,
    properties: { name: `Zone ${id}` },
    geometry: { type: 'Polygon', coordinates: square(at * 10) },
  })),
};

/** Opens an empty page, imports the bundled element and mounts a map. */
async function open(page: Page, files: Map<string, string>) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/bundled-app/**', async (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body></body></html>',
      });
    return route.fulfill({
      contentType: 'text/javascript',
      body: files.get(name)!,
    });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async (regions) => {
    await import(/* @vite-ignore */ '/bundled-app/war-geo-map.js');
    const element = document.createElement('war-geo-map');
    element.style.width = '800px';
    element.style.display = 'block';
    Object.assign(element, {
      regions,
      interactions: { keyboard: { preset: 'wasd', legend: true } },
      a11y: { announcements: { debounceMs: 100 } },
    });
    document.body.append(element);
  }, REGIONS);
  return errors;
}

const map = (page: Page) => page.locator('war-geo-map');
const getZoom = (page: Page) =>
  map(page).evaluate((node: GeoMap) => node.getView().zoom);

for (const [bundler, load] of [
  ['esbuild', loadEsbuildApp],
  ['Vite', loadViteApp],
] as const)
  test.describe(`${bundler} production bundle`, () => {
    let files: Map<string, string>;
    test.beforeAll(async () => {
      files = await load();
    });

    test('binds keys, shows them and announces the view', async ({ page }) => {
      const errors = await open(page, files);
      await expect(map(page).locator('.keys')).toContainText('Zoom in');
      await map(page).locator('svg[part="svg"]').focus();
      await page.keyboard.press('e');
      await expect.poll(() => getZoom(page)).toBeCloseTo(1.5);
      await expect(map(page).locator('[role="status"]')).toContainText(
        /Zoom 1\.5, centred near Zone .*north up/,
      );
      await page.keyboard.press('KeyD');
      await page.keyboard.press('0');
      await expect.poll(() => getZoom(page)).toBe(1);
      expect(errors.join('\n')).toBe('');
    });

    test('plays, pauses and is interrupted by a drag', async ({ page }) => {
      const errors = await open(page, files);
      await expect(map(page).locator('[data-key]')).toHaveCount(3);
      await map(page).evaluate(async (node: GeoMap) => {
        const tour = await node.createCameraSequence(
          [
            { type: 'flyTo', center: [5, 5], zoom: 3, caption: 'One' },
            { type: 'easeTo', center: [25, 5], zoom: 4, caption: 'Two' },
          ],
          { controls: true },
        );
        void tour.play();
      });
      const bar = map(page).locator('.tour');
      await expect(bar).toContainText('Step 1 of 2');
      await map(page).locator('svg[part="svg"]').click();
      await expect(bar.getByRole('button', { name: 'Play' })).toBeVisible();
      await bar.getByRole('button', { name: 'Play' }).click();
      await expect(bar).toContainText('Step 2 of 2');
      await expect.poll(() => getZoom(page)).toBeCloseTo(4);
      expect(errors.join('\n')).toBe('');
    });
  });
