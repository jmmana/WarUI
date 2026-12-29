/**
 * `war-workflow-designer` as an app gets it: bundled from its own entry,
 * minified, lazy code in separate chunks, by esbuild and by Vite.
 */
import { expect, type Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

export const BUNDLERS = ['esbuild', 'Vite'] as const;
export type Bundler = (typeof BUNDLERS)[number];

const NAME = 'war-workflow-designer';
const ENTRY = `packages/components/dist/components/workflow-designer/${NAME}.js`;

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
  const entry = output.find((file) => file.isEntry)!.fileName;
  files.set(`${NAME}.js`, `import './${entry}';`);
  return files;
}

const apps = new Map<Bundler, Promise<Map<string, string>>>();

function getApp(bundler: Bundler): Promise<Map<string, string>> {
  if (!apps.has(bundler))
    apps.set(bundler, bundler === 'Vite' ? loadViteApp() : loadEsbuildApp());
  return apps.get(bundler)!;
}

export interface Flow {
  steps: Record<string, unknown>[];
  connections: Record<string, unknown>[];
}

/** Steps `a`, `b`, `c`… placed at the points given, chained when asked. */
export function createFlow(
  places: readonly (readonly [number, number])[],
  isChained = true,
): Flow {
  const ids = places.map((_, index) => String.fromCharCode(97 + index));
  return {
    steps: places.map(([x, y], index) => ({
      id: ids[index],
      type: 'action',
      label: `Step ${ids[index]}`,
      position: { x, y },
    })),
    connections: isChained
      ? ids.slice(1).map((to, index) => ({
          id: `${ids[index]}${to}`,
          from: ids[index],
          to,
        }))
      : [],
  };
}

interface Logged {
  name: string;
  detail: unknown;
}

/** One designer on an empty page, with its events kept; errors fail the test. */
export async function openDesigner(
  page: Page,
  bundler: Bundler,
  flow: Flow,
  options: Record<string, unknown> = {},
) {
  const files = await getApp(bundler);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/bundled-app/**', async (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body style="margin:0"></body></html>',
      });
    return route.fulfill({
      contentType: 'text/javascript',
      body: files.get(name)!,
    });
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://bundle.test/bundled-app/index.html');
  await page.evaluate(
    async ({ flow, options, entry }) => {
      await import(/* @vite-ignore */ entry);
      await customElements.whenDefined('war-workflow-designer');
      const element = document.createElement('war-workflow-designer');
      element.style.cssText =
        'display:block;width:1280px;--war-workflow-designer-height:760px';
      const log: Logged[] = [];
      for (const name of [
        'selection-change',
        'focus-change',
        'move-start',
        'move-end',
        'marquee-end',
        'resize-start',
        'resize-end',
        'edge-route-change',
        'lock-change',
        'z-order-change',
        'manipulation-cancel',
      ])
        element.addEventListener(`war-${name}`, (event) =>
          log.push({ name, detail: (event as CustomEvent).detail }),
        );
      Object.assign(window, { log });
      Object.assign(element, { value: flow, options, view: 'canvas' });
      document.body.append(element);
    },
    { flow, options, entry: `/bundled-app/${NAME}.js` },
  );
  const designer = page.locator(NAME);
  const card = (id: string) => designer.locator(`.card[data-place="${id}"]`);
  // A flow of hundreds of steps takes some engines a while.
  await expect(card(String(flow.steps[0]!['id']))).toBeVisible({
    timeout: 20_000,
  });
  // The optional parts and the first fit have arrived.
  await expect(designer.locator('.toolbar')).toBeVisible();
  await expect(designer.locator('.selection-status')).toBeAttached();
  await page.waitForTimeout(400);
  // Room around the flow for the gestures that need empty canvas.
  const out = designer.getByRole('button', { name: 'Zoom out' });
  await out.click();
  await out.click();
  await page.waitForTimeout(400);

  const call = <T = unknown>(method: string, ...args: unknown[]) =>
    designer.evaluate(
      async (element, { method, args }) => {
        const target = element as unknown as Record<
          string,
          (...a: unknown[]) => unknown
        >;
        const result = await target[method]!(...args);
        await (element as unknown as { updateComplete: Promise<unknown> })
          .updateComplete;
        return result;
      },
      { method, args },
    ) as Promise<T>;
  const steps = () =>
    designer.evaluate(
      (element) => (element as unknown as { value: Flow }).value.steps,
    ) as Promise<
      {
        id: string;
        position: { x: number; y: number };
        size?: { width: number; height: number };
        locked?: boolean;
        zIndex?: number;
      }[]
    >;
  return {
    designer,
    card,
    call,
    steps,
    errors,
    step: async (id: string) => (await steps()).find((s) => s.id === id)!,
    links: () =>
      designer.evaluate(
        (element) => (element as unknown as { value: Flow }).value.connections,
      ) as Promise<
        {
          id: string;
          from: string;
          to: string;
          waypoints?: { x: number; y: number }[];
        }[]
      >,
    selection: () => call<string[]>('getSelection'),
    events: (name: string) =>
      page.evaluate(
        (name) =>
          (window as unknown as { log: Logged[] }).log
            .filter((item) => item.name === name)
            .map((item) => item.detail),
        name,
      ) as Promise<Record<string, unknown>[]>,
    /** Screen pixels for each unit of the diagram. */
    zoom: async () =>
      (await card(String(flow.steps[0]!['id'])).boundingBox())!.width / 202,
    /** The middle of a card on the screen. */
    middle: async (id: string) => {
      const box = (await card(id).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    },
    async drag(
      from: { x: number; y: number },
      by: { x: number; y: number },
      release = true,
    ) {
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + by.x / 2, from.y + by.y / 2);
      await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 4 });
      if (release) await page.mouse.up();
    },
  };
}
