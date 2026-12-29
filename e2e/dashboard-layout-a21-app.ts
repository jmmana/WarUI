/** The bundled dashboard layout on an empty page, for its browser tests. */
import type { Page } from '@playwright/test';
import { build } from 'esbuild';
import { build as buildWithVite } from 'vite';

const DIR = 'packages/components/dist/components/dashboard-layout';
const ENTRIES = [
  'war-dashboard-layout',
  'dashboard-themes',
  'dashboard-chrome-presets',
  'dashboard-editing',
  'dashboard-keyboard',
];

async function loadEsbuildApp() {
  const out = await build({
    entryPoints: ENTRIES.map((name) => `${DIR}/${name}.js`),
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
  name?: string;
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
      rollupOptions: {
        input: Object.fromEntries(
          ENTRIES.map((name) => [name, `${DIR}/${name}.js`]),
        ),
        preserveEntrySignatures: 'strict',
      },
    },
  });
  const [{ output }] = [result].flat() as unknown as [{ output: Built[] }];
  const files = new Map(
    output.flatMap((file) =>
      file.code === undefined ? [] : [[file.fileName, file.code] as const],
    ),
  );
  for (const file of output)
    if (file.isEntry)
      files.set(`${file.name}.js`, `export * from './${file.fileName}';`);
  return files;
}

/** Vite's production build and esbuild shake trees differently: `WAR_BUNDLER=vite` picks Vite. */
const loadApp = () =>
  process.env['WAR_BUNDLER'] === 'vite' ? loadViteApp() : loadEsbuildApp();

let files: Promise<Map<string, string>> | undefined;

/** Serves the bundled element from a page with `head` and defines it. */
export async function open(page: Page, head = '') {
  const built = await (files ??= loadApp());
  await page.route('**/bundled-app/**', (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    return name === 'index.html'
      ? route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><html lang="en"><head>${head}</head><body style="margin:0"></body></html>`,
        })
      : route.fulfill({
          contentType: 'text/javascript',
          body: built.get(name)!,
        });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async () => {
    await import(/* @vite-ignore */ '/bundled-app/war-dashboard-layout.js');
  });
}

export const tile = (page: Page, id: string) =>
  page.locator(`.tile[data-id="${id}"]`);
