/**
 * `war-data-view` as an app gets it: bundled from its own entry, tree shaken and
 * minified, lazy code in separate chunks. Vite's production build and esbuild
 * shake trees differently, so the data-view specs run against both.
 */
import type { Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

export const BUNDLERS = ['esbuild', 'Vite'] as const;
export type Bundler = (typeof BUNDLERS)[number];
/** How the feature chunk arrives: at once, never, or when the promise settles. */
export type Code = 'fast' | 'fails' | Promise<void>;

export interface App {
  files: Map<string, string>;
  /** The chunk of the feature under test. */
  chunk: string;
}

const ENTRY = 'packages/components/dist/components/data-view/war-data-view.js';

async function loadEsbuildApp(source: string): Promise<App> {
  const out = await buildWithEsbuild({
    entryPoints: [ENTRY],
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    write: false,
    metafile: true,
    logLevel: 'silent',
  });
  const files = new Map(out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text]));
  const [name] = Object.entries(out.metafile.outputs).find(([, output]) =>
    output.entryPoint?.endsWith(source),
  )!;
  return { files, chunk: name.split('/').at(-1)! };
}

interface Built {
  fileName: string;
  code?: string;
  isEntry?: boolean;
  facadeModuleId?: string | null;
}

async function loadViteApp(source: string): Promise<App> {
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
    output.flatMap((file) => (file.code === undefined ? [] : [[file.fileName, file.code] as const])),
  );
  files.set('war-data-view.js', `import './${output.find((file) => file.isEntry)!.fileName}';`);
  return { files, chunk: output.find((file) => file.facadeModuleId?.endsWith(source))!.fileName };
}

/** Bundles the element; `feature` names the lazy feature the spec watches. */
export function loadApp(bundler: Bundler, feature: string): Promise<App> {
  const source = `data-view/features/${feature}.js`;
  return bundler === 'Vite' ? loadViteApp(source) : loadEsbuildApp(source);
}

/** Opens an empty page that imports the bundled element. */
export async function openApp(page: Page, app: App, code: Code): Promise<void> {
  await page.route('**/bundled-app/**', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/bundled-app/')[1]!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body></body></html>',
      });
    if (name === app.chunk && code === 'fails') return route.abort();
    if (name === app.chunk && code !== 'fast') await code;
    return route.fulfill({ contentType: 'text/javascript', body: app.files.get(name)! });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async () => {
    await import(/* @vite-ignore */ '/bundled-app/war-data-view.js');
  });
}
