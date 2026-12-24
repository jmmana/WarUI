/** The bundled dashboard layout on an empty page, for its browser tests. */
import type { Page } from '@playwright/test';
import { build } from 'esbuild';

const ENTRY =
  'packages/components/dist/components/dashboard-layout/war-dashboard-layout.js';

async function loadApp() {
  const out = await build({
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
