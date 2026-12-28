/** The components that take the kit `theme`, bundled, mounted and read as colours. */
import type { Page } from '@playwright/test';
import { build } from 'esbuild';
import { build as buildWithVite } from 'vite';

export const DIST = 'packages/components/dist/components';

const PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
const ITEMS = [
  {
    id: 'a',
    key: 'a',
    value: 'a',
    label: 'Alpha',
    title: 'Alpha',
    x: 0,
    y: 0,
    w: 3,
    h: 2,
  },
  {
    id: 'b',
    key: 'b',
    value: 'b',
    label: 'Beta',
    title: 'Beta',
    x: 3,
    y: 0,
    w: 3,
    h: 2,
  },
];

/** Properties that make each component draw its parts. */
export const COMPONENTS: Record<string, Record<string, unknown>> = {
  'audio-player': { label: 'Player' },
  carousel: { label: 'Slides' },
  'dashboard-layout': { items: ITEMS },
  'dock-manager': { label: 'Dock' },
  'grid-system': { label: 'Grid' },
  'image-comparer': { beforeSrc: PIXEL, afterSrc: PIXEL, label: 'Compare' },
  'image-viewer': { src: PIXEL, label: 'Viewer' },
  'in-place-editor': { value: 'Text', label: 'Name' },
  masonry: { label: 'Cards' },
  'mega-menu': { items: ITEMS, label: 'Menu' },
  'month-year-picker': { label: 'Month' },
  'resizable-box': { label: 'Box' },
  'signature-pad': { label: 'Signature' },
  splitter: { label: 'Panes' },
  stepper: { steps: ITEMS, items: ITEMS, label: 'Steps' },
  tour: { steps: [{ id: 'a', title: 'First step', content: 'Read this' }] },
};

export type Files = Map<string, string>;

export const BUNDLERS = ['esbuild', 'Vite'] as const;
export type Bundler = (typeof BUNDLERS)[number];

async function loadKitWithVite(root: string): Promise<Files> {
  const result = await buildWithVite({
    configFile: false,
    base: './',
    logLevel: 'silent',
    build: {
      write: false,
      modulePreload: false,
      rollupOptions: {
        input: Object.fromEntries(
          Object.keys(COMPONENTS).map((name) => [
            `war-${name}`,
            `${root}/${name}/war-${name}.js`,
          ]),
        ),
        preserveEntrySignatures: false,
        output: { entryFileNames: '[name].js', chunkFileNames: '[hash].js' },
      },
    },
  });
  const [{ output }] = [result].flat() as unknown as [
    { output: { fileName: string; code?: string }[] },
  ];
  return new Map(
    output.flatMap((file) =>
      file.code === undefined ? [] : [[file.fileName, file.code] as const],
    ),
  );
}

/** Bundles every entry at once, so they share their chunks. */
export async function loadKit(
  bundler: Bundler,
  root: string = DIST,
): Promise<Files> {
  if (bundler === 'Vite') return loadKitWithVite(root);
  const out = await build({
    entryPoints: Object.keys(COMPONENTS).map(
      (name) => `${root}/${name}/war-${name}.js`,
    ),
    entryNames: '[name]',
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

/** An empty page with `head` that has one component defined. */
export async function openKit(
  page: Page,
  files: Files,
  name: string,
  head = '',
) {
  await page.route('**/kit-app/**', (route) => {
    const file = new URL(route.request().url()).pathname.split('/kit-app/')[1]!;
    return file === 'index.html'
      ? route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><html lang="en"><head>${head}</head><body style="margin:0"></body></html>`,
        })
      : route.fulfill({
          contentType: 'text/javascript',
          body: files.get(file)!,
        });
  });
  await page.goto('/kit-app/index.html');
  await page.evaluate(async (entry) => {
    await import(/* @vite-ignore */ `/kit-app/war-${entry}.js`);
  }, name);
}

/** Mounts one component with its own `theme` and inside a themed section, or neither. */
export async function mountKit(
  page: Page,
  name: string,
  theme = 'unset',
  around = 'none',
) {
  await page.evaluate(
    async ([tag, props, own, section]) => {
      document.body.replaceChildren();
      const el = document.createElement(
        `war-${tag as string}`,
      ) as HTMLElement & {
        updateComplete: Promise<unknown>;
        start?: () => boolean;
      };
      Object.assign(el, structuredClone(props));
      el.innerHTML = '<div>One</div><div>Two</div>';
      el.style.display = 'block';
      el.style.width = '800px';
      el.style.height = '300px';
      if (own !== 'unset') el.setAttribute('theme', own as string);
      const wrap = document.createElement('section');
      if (section !== 'none')
        wrap.setAttribute('data-war-theme', section as string);
      wrap.append(el);
      document.body.append(wrap);
      await el.updateComplete;
      if (tag === 'tour') el.start!();
      // Lazy parts and the styles of a second render.
      for (let i = 0; i < 4; i++) {
        await new Promise((done) => setTimeout(done, 40));
        await el.updateComplete;
      }
    },
    [name, COMPONENTS[name]!, theme, around] as const,
  );
}

/** Background, text and border colour of the element and of every drawn part. */
export function readColours(page: Page, name: string) {
  return page.evaluate((tag) => {
    const out: string[] = [];
    const read = (node: Element) => {
      const box = node.getBoundingClientRect();
      if (node.tagName === 'STYLE' || box.width < 2 || box.height < 2) return;
      const style = getComputedStyle(node);
      const border =
        parseFloat(style.borderTopWidth) > 0 ? style.borderTopColor : '';
      out.push(
        `${node.localName}.${node.getAttribute('class') ?? ''} ${style.backgroundColor} ${style.color} ${border}`,
      );
    };
    const walk = (root: Element | ShadowRoot) => {
      for (const node of root.querySelectorAll('*')) {
        read(node);
        if (node.shadowRoot) walk(node.shadowRoot);
      }
    };
    const host = document.querySelector(`war-${tag}`)!;
    read(host);
    if (host.shadowRoot) walk(host.shadowRoot);
    return out;
  }, name);
}
