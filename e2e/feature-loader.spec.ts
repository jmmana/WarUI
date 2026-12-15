import { expect, test, type Page } from '@playwright/test';
import { build } from 'esbuild';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The lazy feature loader in every browser, unminified (served as built) and
 * minified (bundled the way an application ships it). A text box with no
 * feature property set must not request any feature chunk; setting one by
 * property or attribute must load exactly that feature and render it.
 */

const FEATURES = [
  'mask',
  'paste',
  'counter',
  'multiline',
  'actions',
  'suggestions',
  'validation',
  'autofill',
  'timing',
  'testing',
];
const ENTRY = 'packages/components/dist/components/text-box/war-text-box.js';
const root = fileURLToPath(new URL('..', import.meta.url));

interface Served {
  /** The module that defines war-text-box. */
  entry: string;
  /** Serves the build and records the feature chunks the page requests. */
  serve(page: Page, loaded: string[]): Promise<void>;
}

/** The files as built, served by the e2e dev server. */
const dist: Served = {
  entry: `/${ENTRY}`,
  async serve(page, loaded) {
    await page.route(
      (url) => /\/text-box\/features\/\w+\.js$/.test(url.pathname),
      (route) => {
        const name = basename(new URL(route.request().url()).pathname, '.js');
        if (FEATURES.includes(name)) loaded.push(name);
        return route.continue();
      },
    );
  },
};

let bundle:
  | Promise<{ files: Map<string, Uint8Array>; features: Map<string, string> }>
  | undefined;

/** A minified, code-split production bundle: no readable names anywhere. */
function minify() {
  bundle ??= build({
    absWorkingDir: root,
    entryPoints: [ENTRY],
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    write: false,
    outdir: 'min',
    metafile: true,
    logLevel: 'silent',
  }).then(({ outputFiles, metafile }) => {
    const files = new Map(
      outputFiles.map((file) => [basename(file.path), file.contents]),
    );
    const features = new Map<string, string>();
    for (const [out, meta] of Object.entries(metafile.outputs)) {
      const name = /text-box\/features\/(\w+)\.js$/.exec(
        meta.entryPoint ?? '',
      )?.[1];
      if (name && FEATURES.includes(name)) features.set(basename(out), name);
    }
    expect([...features.values()].sort()).toEqual([...FEATURES].sort());
    return { files, features };
  });
  return bundle;
}

const minified: Served = {
  entry: '/min/war-text-box.js',
  async serve(page, loaded) {
    const { files, features } = await minify();
    await page.route(
      (url) => url.pathname.startsWith('/min/'),
      (route) => {
        const file = basename(new URL(route.request().url()).pathname);
        const body = files.get(file);
        if (!body) return route.fulfill({ status: 404 });
        const name = features.get(file);
        if (name) loaded.push(name);
        return route.fulfill({
          body: Buffer.from(body),
          contentType: 'text/javascript',
        });
      },
    );
  },
};

/** Waits for every text box, including the feature loads its update starts. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      [...document.querySelectorAll('war-text-box')].map(
        (el) =>
          (el as unknown as { updateComplete: Promise<boolean> })
            .updateComplete,
      ),
    ),
  );
}

/** Defines war-text-box, then waits until every text box has settled. */
async function define(page: Page, entry: string): Promise<void> {
  await page.evaluate(async (src) => {
    await import(src);
    await customElements.whenDefined('war-text-box');
  }, entry);
  await settled(page);
}

for (const [label, served] of [
  ['unminified', dist],
  ['minified', minified],
] as const) {
  test.describe(`feature loader (${label})`, () => {
    let loaded: string[];

    test.beforeEach(async ({ page }) => {
      loaded = [];
      await served.serve(page, loaded);
      await page.goto('/e2e/fixtures/feature-loader.html');
    });

    test('requests no feature chunk while no feature property is set', async ({
      page,
    }) => {
      await define(page, served.entry);
      await page.evaluate(() => {
        const el = document.createElement('war-text-box') as HTMLElement &
          Record<string, unknown>;
        el.id = 'late';
        el.label = 'Late';
        document.body.append(el);
        // Setting a property to its default is not a use.
        el.mask = '';
        el.counter = '';
        el.rows = 3;
        el.textCase = 'none';
        el.insertSpaces = true;
        el.asyncDebounce = 300;
      });
      await settled(page);
      await expect(page.getByRole('textbox', { name: 'Idle' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Late' })).toBeVisible();
      expect(loaded).toEqual([]);
    });

    test('a property loads its feature and renders it', async ({ page }) => {
      await define(page, served.entry);
      await page.evaluate(() => {
        const el = document.createElement('war-text-box');
        el.id = 'copy';
        el.setAttribute('label', 'Copy');
        document.body.append(el);
      });
      await settled(page);
      expect(loaded).toEqual([]);
      await page.evaluate(() => {
        (
          document.getElementById('copy') as unknown as { copyable: boolean }
        ).copyable = true;
      });
      await settled(page);
      await expect(page.locator('#copy [part~="action-copy"]')).toBeVisible();
      expect(loaded).toEqual(['actions']);
    });

    test('an attribute loads its feature and renders it', async ({ page }) => {
      await define(page, served.entry);
      await page.evaluate(() => {
        const el = document.createElement('war-text-box');
        el.id = 'count';
        el.setAttribute('label', 'Count');
        el.setAttribute('maxlength', '10');
        document.body.append(el);
      });
      await settled(page);
      expect(loaded).toEqual([]);
      await page.evaluate(() =>
        document.getElementById('count')!.setAttribute('counter', 'used'),
      );
      await settled(page);
      await expect(page.locator('#count [part="counter"]')).toHaveText(
        '0 / 10',
      );
      expect(loaded).toEqual(['counter']);
    });

    test('an attribute present before the element is defined loads its feature', async ({
      page,
    }) => {
      await page.evaluate(() =>
        document.body.insertAdjacentHTML(
          'beforeend',
          '<war-text-box id="early" label="Early" counter="used" maxlength="5"></war-text-box>',
        ),
      );
      await define(page, served.entry);
      await expect(page.locator('#early [part="counter"]')).toHaveText('0 / 5');
      expect(loaded).toEqual(['counter']);
    });

    test('a property set before upgrade loads its feature', async ({
      page,
    }) => {
      await page.evaluate(() => {
        const el = document.createElement('war-text-box') as HTMLElement &
          Record<string, unknown>;
        el.id = 'upgrade';
        el.setAttribute('label', 'Upgrade');
        el.copyable = true;
        document.body.append(el);
      });
      await define(page, served.entry);
      await expect(
        page.locator('#upgrade [part~="action-copy"]'),
      ).toBeVisible();
      expect(loaded).toEqual(['actions']);
    });

    test('a property with no initializer set right after createElement loads its feature', async ({
      page,
    }) => {
      await define(page, served.entry);
      await page.evaluate(() => {
        const el = document.createElement('war-text-box') as HTMLElement &
          Record<string, unknown>;
        el.suggestions = ['Alpha', 'Beta'];
        el.id = 'suggest';
        el.setAttribute('label', 'Suggest');
        document.body.append(el);
      });
      await settled(page);
      await expect(page.locator('#suggest datalist option')).toHaveCount(2);
      expect(loaded).toEqual(['suggestions']);
    });
  });
}
