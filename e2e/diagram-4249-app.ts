/**
 * `war-diagram` as an app gets it: bundled from its own entry, minified, lazy
 * code in separate chunks, by esbuild and by Vite.
 */
import type { Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

export const BUNDLERS = ['esbuild', 'Vite'] as const;
export type Bundler = (typeof BUNDLERS)[number];

const ENTRY = 'packages/components/dist/components/diagram/war-diagram.js';

interface Built {
  fileName: string;
  code?: string;
  isEntry?: boolean;
}

async function loadEsbuildApp(): Promise<Map<string, string>> {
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

async function loadViteApp(): Promise<Map<string, string>> {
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
    'war-diagram.js',
    `import './${output.find((file) => file.isEntry)!.fileName}';`,
  );
  return files;
}

export function loadApp(bundler: Bundler): Promise<Map<string, string>> {
  return bundler === 'Vite' ? loadViteApp() : loadEsbuildApp();
}

const NODES = [
  {
    id: 'a',
    type: 'task',
    x: 40,
    y: 40,
    width: 120,
    height: 60,
    data: { label: 'Alfa' },
    style: { fill: '#f59e0b' },
  },
  {
    id: 'b',
    type: 'task',
    x: 260,
    y: 40,
    width: 120,
    height: 60,
    data: { label: 'Beta' },
  },
];
const CONNECTORS = [
  {
    id: 'ab',
    source: { nodeId: 'a' },
    target: { nodeId: 'b' },
    points: [{ x: 210, y: 140 }],
  },
];

/** Opens a page with a diagram of two nodes and one connector, `attributes` set on it. */
export async function openDiagram(
  page: Page,
  files: Map<string, string>,
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<void> {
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
  await page.evaluate(
    async ({ attributes, props, nodes, connectors }) => {
      await import(/* @vite-ignore */ '/bundled-app/war-diagram.js');
      await customElements.whenDefined('war-diagram');
      const element = document.createElement('war-diagram');
      for (const [name, value] of Object.entries(attributes))
        element.setAttribute(name, value);
      element.style.cssText = 'display:block;width:700px;height:400px';
      Object.assign(element, props);
      const { model } = element as unknown as {
        model: {
          addNode(node: unknown): void;
          addConnector(connector: unknown): void;
        };
      };
      for (const node of nodes) model.addNode(node);
      for (const connector of connectors) model.addConnector(connector);
      document.body.replaceChildren(element);
      (element as unknown as { requestUpdate(): void }).requestUpdate();
    },
    { attributes, props, nodes: NODES, connectors: CONNECTORS },
  );
}
