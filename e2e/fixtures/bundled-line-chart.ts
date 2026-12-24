/**
 * `war-line-chart` as an app gets it: bundled from its own entry, minified,
 * lazy code in separate chunks, by esbuild and by Vite.
 */
import type { Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

const ENTRY =
  'packages/components/dist/components/line-chart/war-line-chart.js';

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
    'war-line-chart.js',
    `import './${output.find((file) => file.isEntry)!.fileName}';`,
  );
  return files;
}

export const BUNDLERS = [
  ['esbuild', loadEsbuildApp],
  ['Vite', loadViteApp],
] as const;

/** Opens an empty page with the bundled element defined; returns its errors. */
export async function openLineChart(page: Page, files: Map<string, string>) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/bundled-app/**', async (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        // No theme is loaded: without this one token the first series has no colour.
        body: '<!doctype html><html lang="en" style="--war-color-primary:#1d4ed8"><body></body></html>',
      });
    return route.fulfill({
      contentType: 'text/javascript',
      body: files.get(name)!,
    });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async () => {
    await import(/* @vite-ignore */ '/bundled-app/war-line-chart.js');
  });
  return errors;
}
