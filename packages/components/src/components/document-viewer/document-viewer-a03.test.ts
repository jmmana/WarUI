import { afterEach, expect, test, vi } from 'vitest';
import type { WarDocumentViewerPaintContext } from './viewer-render-types.js';
import {
  collect,
  fakeCanvas,
  FakeWorker,
  makeViewer,
  openPages,
  pageDecoder,
  part,
  pdfBytes,
  settle,
} from './viewer-test-kit.js';
import { WarDocumentViewer } from './war-document-viewer.js';
import { warDocumentViewerCanvasLimits } from './viewer-render-math.js';

afterEach(() => document.body.replaceChildren());

const richPage = {
  getTextItems: () => [
    { text: 'Hello', x: 10, y: 20, width: 40, height: 12 },
    { text: 'World', x: 60, y: 20, width: 40, height: 12 },
  ],
  getAnnotations: () => [
    { type: 'highlight', x: 10, y: 20, width: 40, height: 12 },
  ],
  getFormFields: () => [
    {
      name: 'email',
      type: 'text' as const,
      x: 10,
      y: 50,
      width: 80,
      height: 14,
    },
  ],
};
const layerNames = (el: Element): string[] =>
  [...el.children].map((c) => (c as HTMLElement).dataset['layer'] ?? '');

test('DOCU-A03-F01 each page stacks canvas, text, annotation and form layers in one coordinate space', async () => {
  const el = await openPages([richPage, richPage, richPage]);
  const page = el.getPageElement(2)!;
  expect(layerNames(page)).toEqual(['canvas', 'text', 'annotations', 'forms']);
  expect(WarDocumentViewer.layerOrder).toEqual(layerNames(page));
  expect(page.getAttribute('role')).toBe('region');
  expect(page.getAttribute('aria-label')).toBe('Page 2 of 3');
  expect(page.querySelector('.layer-canvas')!.getAttribute('aria-hidden')).toBe(
    'true',
  );
  expect(page.querySelector('.layer-text')!.textContent).toBe('HelloWorld');
  for (const zoom of [0.5, 1, 2]) {
    el.zoom = zoom;
    await el.reload();
    const frame = el.getPageElement(1)!;
    expect(frame.style.getPropertyValue('--war-page-width')).toBe(
      `${200 * zoom}px`,
    );
    const span = frame.querySelector<HTMLElement>('.layer-text span')!;
    expect(span.style.left).toBe(`${10 * zoom}px`);
    expect(span.style.width).toBe(`${40 * zoom}px`);
    const note = frame.querySelector<HTMLElement>('.annotation')!;
    expect(note.style.top).toBe(`${20 * zoom}px`);
    for (const layer of frame.children)
      expect((layer as HTMLElement).style.width).toBe('');
  }
});

test('DOCU-A03-F01 pagerendered fires once per page after every layer is painted', async () => {
  const el = await makeViewer({
    decoders: [pageDecoder([richPage, richPage])],
  });
  const seen: string[][] = [];
  el.addEventListener('war-pagerendered', (e) => {
    const page = (e as CustomEvent<{ page: number }>).detail.page;
    seen.push(layerNames(el.getPageElement(page)!));
  });
  await el.load(pdfBytes(2));
  expect(seen).toHaveLength(2);
  for (const names of seen)
    expect(names).toEqual(['canvas', 'text', 'annotations', 'forms']);
});

test('DOCU-A03-F01 edge cases: no text, non-zero origin, mixed page sizes', async () => {
  const el = await openPages([
    {},
    {
      origin: { x: 100, y: 50 },
      getTextItems: () => [{ text: 'A', x: 110, y: 60, width: 5, height: 5 }],
    },
    { width: 400, height: 50 },
  ]);
  expect(
    el.getPageElement(1)!.querySelector('.layer-text')!.children,
  ).toHaveLength(0);
  const span = el
    .getPageElement(2)!
    .querySelector<HTMLElement>('.layer-text span')!;
  expect([span.style.left, span.style.top]).toEqual(['10px', '10px']);
  expect(el.getPageElement(3)!.style.getPropertyValue('--war-page-width')).toBe(
    '400px',
  );
  expect(el.getPageElement(1)!.style.getPropertyValue('--war-page-width')).toBe(
    '200px',
  );
  expect(el.getPageElement(9)).toBeNull();
  expect(part(el, '.pages')!.children).toHaveLength(3);
});

test('DOCU-A03-F02 a layer disabled at init has no nodes and does no work', async () => {
  const el = await openPages([richPage, richPage], {
    layers: { annotations: false, forms: false },
  });
  const page = el.getPageElement(1)!;
  expect(layerNames(page)).toEqual(['canvas', 'text']);
  expect(el.getLayerBuildCount()).toMatchObject({
    annotations: 0,
    forms: 0,
    text: 2,
  });
  expect(page.querySelector('.annotation, input')).toBeNull();
});

test('DOCU-A03-F02 setLayerEnabled removes a layer at once, fires layerchange and rebuilds on re-enable', async () => {
  const el = await openPages([richPage, richPage]);
  const log = collect(el, 'layerchange');
  el.setLayerEnabled('text', false);
  expect(el.getPageElement(1)!.querySelector('.layer-text')).toBeNull();
  expect(log).toHaveLength(1);
  expect(log[0]!.detail).toMatchObject({ layer: 'text', enabled: false });
  const before = el.getLayerBuildCount()['text'];
  el.setLayerEnabled('text', true);
  expect(layerNames(el.getPageElement(2)!)).toEqual([
    'canvas',
    'text',
    'annotations',
    'forms',
  ]);
  expect(el.getLayerBuildCount()['text']).toBe(before! + 2);
  el.setLayerEnabled('text', true);
  expect(log).toHaveLength(2);
});

test('DOCU-A03-F02 text stays selectable over a blank page when the canvas layer is off, and an unknown name throws', async () => {
  const el = await openPages([richPage], { layers: { canvas: false } });
  const page = el.getPageElement(1)!;
  expect(page.querySelector('.layer-canvas')).toBeNull();
  expect(page.querySelector('.layer-text')!.textContent).toBe('HelloWorld');
  expect(page.style.getPropertyValue('--war-page-height')).toBe('100px');
  expect(() => el.setLayerEnabled('nope' as never, true)).toThrow(
    /Unknown layer/,
  );
});

const painted = (
  log: { ratio: number; scale: number; canvas: HTMLCanvasElement }[],
): {
  paint: (c: WarDocumentViewerPaintContext) => void;
  width: number;
  height: number;
} => ({
  width: 333,
  height: 100,
  paint: (c) =>
    void log.push({
      ratio: c.pixelRatio,
      scale: c.renderScale,
      canvas: c.canvas,
    }),
});

test('DOCU-A03-F03 the backing store is css size times the pixel ratio and the transform follows', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 2);
  const log: { ratio: number; scale: number; canvas: HTMLCanvasElement }[] = [];
  const el = await openPages([painted(log)]);
  expect(el.getEffectivePixelRatio()).toBe(2);
  expect(log[0]!.canvas.width).toBe(666);
  expect(fake.contexts[0]!.calls[0]).toEqual([
    'setTransform',
    2,
    0,
    0,
    2,
    0,
    0,
  ]);
  el.pixelRatio = 1.25;
  await el.updateComplete;
  await settle(0);
  const canvas = el.getPageElement(1)!.querySelector('canvas')!;
  expect(canvas.width).toBe(416);
  expect(el.getPageElement(1)!.style.getPropertyValue('--war-page-width')).toBe(
    '333px',
  );
  expect(log.at(-1)!.scale).toBe(1.25);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F03 a resolution change re-renders and fires pixelratiochange with both values', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  let listener: (() => void) | undefined;
  vi.stubGlobal('matchMedia', () => ({
    addEventListener: (_: string, fn: () => void) => (listener = fn),
    removeEventListener: () => undefined,
  }));
  const log: { ratio: number; scale: number; canvas: HTMLCanvasElement }[] = [];
  const el = await openPages([painted(log)]);
  const events = collect(el, 'pixelratiochange');
  vi.stubGlobal('devicePixelRatio', 3);
  listener!();
  await settle(0);
  expect(events.map((e) => e.detail)).toEqual([{ previous: 1, current: 3 }]);
  expect(el.getPageElement(1)!.querySelector('canvas')!.width).toBe(999);
  listener!();
  expect(events).toHaveLength(1);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F03 fixed ratios win over the device and a missing devicePixelRatio falls back to 1', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', undefined);
  const log: { ratio: number; scale: number; canvas: HTMLCanvasElement }[] = [];
  const el = await openPages([painted(log)]);
  expect(el.getEffectivePixelRatio()).toBe(1);
  el.pixelRatio = 3;
  expect(el.getEffectivePixelRatio()).toBe(3);
  el.setAttribute('pixel-ratio', 'auto');
  await el.updateComplete;
  expect(el.pixelRatio).toBe('auto');
  fake.restore();
  vi.unstubAllGlobals();
});

const sized = (
  width: number,
  height: number,
): { width: number; height: number; paint: () => void } => ({
  width,
  height,
  paint: () => undefined,
});
const canvasOf = (el: WarDocumentViewer): HTMLCanvasElement =>
  el.getPageElement(1)!.querySelector('canvas')!;

test('DOCU-A03-F04 an area limit lowers the scale proportionally and reports requested and applied scale', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const el = await makeViewer({
    decoders: [pageDecoder([sized(1000, 500)])],
    zoom: 4,
    maxCanvasPixels: 1_000_000,
  });
  const events = collect(el, 'renderqualityclamped');
  await el.load(pdfBytes(1));
  const canvas = canvasOf(el);
  expect(canvas.width * canvas.height).toBeLessThanOrEqual(1_000_000);
  expect(canvas.width / canvas.height).toBeCloseTo(2, 1);
  expect(events).toHaveLength(1);
  expect(events[0]!.detail).toMatchObject({ page: 1, requestedScale: 4 });
  expect(events[0]!.detail['appliedScale']).toBeCloseTo(
    el.getRenderScale(1),
    6,
  );
  expect(el.getRenderScale(1)).toBeLessThan(1.42);
  expect(el.getPageElement(1)!.style.getPropertyValue('--war-page-width')).toBe(
    '4000px',
  );
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F04 a very wide page hits the dimension limit while the area limit still holds', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const el = await makeViewer({
    decoders: [pageDecoder([sized(10000, 100)])],
    maxCanvasDimension: 4096,
  });
  const events = collect(el, 'renderqualityclamped');
  await el.load(pdfBytes(1));
  expect(canvasOf(el).width).toBeLessThanOrEqual(4096);
  expect(events).toHaveLength(1);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F04 unclamped pages stay silent, tiny limits still render and runtime changes re-render', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const el = await openPages([sized(100, 100)]);
  const events = collect(el, 'renderqualityclamped');
  expect(canvasOf(el).width).toBe(100);
  expect(events).toHaveLength(0);
  el.maxCanvasPixels = 2500;
  await el.updateComplete;
  await settle(0);
  expect(canvasOf(el).width * canvasOf(el).height).toBeLessThanOrEqual(2500);
  expect(events).toHaveLength(1);
  expect(el.getRenderScale(1)).toBeLessThan(0.5);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F04 the defaults sit at or below the documented limits of every engine', () => {
  const { chromium, gecko, webkit } = warDocumentViewerCanvasLimits;
  expect(new WarDocumentViewer().maxCanvasPixels).toBe(
    Math.min(chromium.maxPixels, gecko.maxPixels, webkit.maxPixels),
  );
  expect(new WarDocumentViewer().maxCanvasDimension).toBeLessThanOrEqual(
    Math.min(chromium.maxDimension, gecko.maxDimension, webkit.maxDimension),
  );
});

const smoothingSet = (
  ctx: { calls: [string, ...unknown[]][] },
  key: string,
): unknown[] => ctx.calls.filter((c) => c[0] === `set:${key}`).map((c) => c[1]);

test('DOCU-A03-F05 imageSmoothing and quality reach the drawing context before the page paints', async () => {
  const fake = fakeCanvas();
  const seen: boolean[] = [];
  const page = {
    width: 50,
    height: 50,
    paint: (c: WarDocumentViewerPaintContext) => void seen.push(c.smoothing),
  };
  const el = await openPages([page], {
    imageSmoothing: false,
    imageSmoothingQuality: 'high',
  });
  expect(seen).toEqual([false]);
  expect(smoothingSet(fake.contexts[0]!, 'imageSmoothingEnabled')).toEqual([
    false,
  ]);
  expect(smoothingSet(fake.contexts[0]!, 'imageSmoothingQuality')).toEqual([
    'high',
  ]);
  const log = collect(el, 'loadstart');
  el.imageSmoothing = true;
  await el.updateComplete;
  await settle(0);
  expect(log).toHaveLength(0);
  expect(seen).toEqual([false, true]);
  fake.restore();
});

test('DOCU-A03-F05 the document interpolate flag keeps an image smooth only while it is respected', async () => {
  const fake = fakeCanvas();
  const seen: boolean[] = [];
  const page = {
    width: 50,
    height: 50,
    interpolate: true,
    paint: (c: WarDocumentViewerPaintContext) => {
      seen.push(c.smoothing);
      c.applySmoothing(false);
      seen.push(fake.contexts.at(-1)!['imageSmoothingEnabled'] as boolean);
    },
  };
  const el = await openPages([page], { imageSmoothing: false });
  expect(seen).toEqual([true, false]);
  el.respectInterpolateFlag = false;
  await el.updateComplete;
  await settle(0);
  expect(seen.slice(2)).toEqual([false, false]);
  fake.restore();
});

test('DOCU-A03-F05 browsers without imageSmoothingQuality only get the on/off switch, and raster pages are flagged', async () => {
  const fake = fakeCanvas({ quality: false });
  await openPages([{ width: 10, height: 10, paint: () => undefined }], {
    imageSmoothingQuality: 'high',
  });
  expect(smoothingSet(fake.contexts[0]!, 'imageSmoothingQuality')).toEqual([]);
  expect(smoothingSet(fake.contexts[0]!, 'imageSmoothingEnabled')).toEqual([
    true,
  ]);
  fake.restore();
  const flat = await openPages([{}], { imageSmoothing: false });
  expect(flat.getPageElement(1)!.dataset['smoothing']).toBe('off');
});

test('DOCU-A03-F06 paper, transparent and custom backgrounds sit under the content and the canvas stays unfilled', async () => {
  const fake = fakeCanvas();
  const seen: (string | null)[] = [];
  const page = {
    width: 50,
    height: 50,
    paint: (c: WarDocumentViewerPaintContext) => void seen.push(c.background),
  };
  const el = await openPages([page, richPage]);
  const frame = el.getPageElement(1)!;
  expect(frame.dataset['background']).toBe('paper');
  expect(frame.dataset['border']).toBe('on');
  el.pageBackground = 'transparent';
  await el.updateComplete;
  await settle(0);
  expect(frame.dataset['background']).toBe('transparent');
  expect(seen.at(-1)).toBeNull();
  expect(fake.contexts.at(-1)!.calls.some((c) => c[0] === 'fillRect')).toBe(
    false,
  );
  expect(el.getPageElement(2)!.querySelector('.layer-text')!.textContent).toBe(
    'HelloWorld',
  );
  el.pageBackground = 'color-mix(in srgb, currentColor 50%, transparent)';
  await el.updateComplete;
  await settle(0);
  expect(frame.dataset['background']).toBe('custom');
  expect(frame.style.getPropertyValue('--war-page-background')).toBe(
    'color-mix(in srgb, currentColor 50%, transparent)',
  );
  expect(seen.at(-1)).toBe('color-mix(in srgb, currentColor 50%, transparent)');
  const layers = [...frame.children].map(
    (c) => (c as HTMLElement).dataset['layer'],
  );
  expect(layers[0]).toBe('canvas');
  fake.restore();
});

test('DOCU-A03-F06 changing the background re-renders without reloading and the border can be removed', async () => {
  const el = await openPages([richPage]);
  const starts = collect(el, 'loadstart', 'pagerendered');
  el.pageBackground = 'transparent';
  el.pageBorder = false;
  await el.updateComplete;
  await settle(0);
  expect(starts.map((e) => e.name)).toEqual(['pagerendered']);
  expect(el.getPageElement(1)!.dataset['border']).toBe('off');
});

const rect = (
  left: number,
  top: number,
  width: number,
  height: number,
): DOMRect =>
  ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
  }) as DOMRect;
/** Gives the scroller and the first page a layout box so the viewport can be computed. */
function layout(
  el: WarDocumentViewer,
  scrollTop: number,
  pageHeight: number,
): void {
  const pages = part(el, '.pages')!;
  pages.getBoundingClientRect = () => rect(0, 0, 1200, 600);
  const frame = el.getPageElement(1)!;
  frame.getBoundingClientRect = () => rect(0, -scrollTop, 4000, pageHeight);
}

test('DOCU-A03-F07 below the threshold one canvas is used and above it only tiles near the viewport render', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const page = { width: 1000, height: 1000, paint: () => undefined };
  const el = await makeViewer({
    decoders: [pageDecoder([page])],
    zoom: 1,
    tiling: { enabled: true, threshold: 2, tileSize: 512, margin: 0 },
  });
  await el.load(pdfBytes(1));
  expect(el.getPageElement(1)!.querySelectorAll('canvas')).toHaveLength(1);
  expect(el.getVisibleTiles(1)).toHaveLength(0);
  layout(el, 0, 4000);
  const events = collect(el, 'tilerendered');
  el.zoom = 4;
  await el.updateComplete;
  // The tile painting code loads on demand: wait for the tiles, not for a time.
  await vi.waitFor(() => expect(events).toHaveLength(6));
  const tiles = el.getVisibleTiles(1);
  expect(tiles).toHaveLength(6);
  expect(tiles.every((t) => t.col <= 2 && t.row <= 1)).toBe(true);
  expect([tiles[0]!.col, tiles[0]!.row]).toEqual([1, 0]);
  expect(
    events.find((e) => e.detail['col'] === 0 && e.detail['row'] === 0)!.detail,
  ).toMatchObject({
    page: 1,
    scale: 4,
    tile: { x: 0, y: 0, width: 128, height: 128 },
  });
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F07 adjacent tiles share exact pixel edges, so there are no seams', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1.5);
  const page = { width: 333, height: 211, paint: () => undefined };
  const el = await makeViewer({
    decoders: [pageDecoder([page])],
    zoom: 3,
    tiling: { enabled: true, threshold: 1, tileSize: 200, margin: 9 },
  });
  await el.load(pdfBytes(1));
  const tiles = el.getVisibleTiles(1);
  const scale = 4.5;
  const back = tiles.map((t) => ({
    col: t.col,
    row: t.row,
    x: Math.round(t.x * scale),
    y: Math.round(t.y * scale),
    w: Math.round(t.width * scale),
    h: Math.round(t.height * scale),
  }));
  for (const t of back) {
    const right = back.find((n) => n.row === t.row && n.col === t.col + 1);
    if (right) expect(t.x + t.w).toBe(right.x);
    const below = back.find((n) => n.col === t.col && n.row === t.row + 1);
    if (below) expect(t.y + t.h).toBe(below.y);
  }
  const last = back.find(
    (t) => t.col === Math.max(...back.map((b) => b.col)) && t.row === 0,
  )!;
  expect(last.x + last.w).toBe(Math.ceil(333 * scale));
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F07 scrolling renders the new tiles, drops the old ones and the grid overlay can be shown', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const el = await makeViewer({
    decoders: [
      pageDecoder([{ width: 1000, height: 1000, paint: () => undefined }]),
    ],
    zoom: 4,
    tiling: {
      enabled: true,
      threshold: 2,
      tileSize: 512,
      margin: 0,
      showGrid: true,
    },
  });
  await el.load(pdfBytes(1));
  expect(el.getVisibleTiles(1).every((t) => t.row <= 1)).toBe(true);
  expect(el.getPageElement(1)!.dataset['tiles']).toBe('grid');
  layout(el, 2000, 4000);
  part(el, '.pages')!.dispatchEvent(new Event('scroll'));
  await vi.waitFor(() => {
    const rows = el.getVisibleTiles(1).map((t) => t.row);
    expect(Math.min(...rows)).toBe(3);
    expect(el.getPageElement(1)!.querySelectorAll('.tile').length).toBe(
      rows.length,
    );
  });
  fake.restore();
  vi.unstubAllGlobals();
});

const isPreview = (c: WarDocumentViewerPaintContext): boolean =>
  c.canvas.className === 'preview';

test('DOCU-A03-F08 the preview shows first at a smaller scale and the full render replaces it in place', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const order: string[] = [];
  const page = {
    width: 400,
    height: 200,
    paint: (c: WarDocumentViewerPaintContext) =>
      void order.push(isPreview(c) ? 'paint-preview' : 'paint-full'),
  };
  const el = await makeViewer({
    decoders: [pageDecoder([page])],
    progressive: { enabled: true, previewScale: 0.25 },
  });
  const log = collect(el, 'previewrendered', 'pagerendered');
  await el.load(pdfBytes(1));
  expect(log.map((e) => e.name)).toEqual(['previewrendered', 'pagerendered']);
  expect(log[0]!.detail).toMatchObject({ page: 1, scale: 0.25 });
  const layer = el.getPageElement(1)!.querySelector('.layer-canvas')!;
  expect(layer.children).toHaveLength(1);
  const canvas = layer.firstElementChild as HTMLCanvasElement;
  expect(canvas.className).toContain('fade-in');
  expect(canvas.className).not.toContain('preview');
  expect(canvas.width).toBe(400);
  expect(
    el.getPageElement(1)!.style.getPropertyValue('--war-page-height'),
  ).toBe('200px');
  expect(order[0]).toBe('paint-preview');
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F08 a cancelled full render leaves the preview visible and a faster full render discards it', async () => {
  const fake = fakeCanvas();
  vi.stubGlobal('devicePixelRatio', 1);
  const cancelled = {
    width: 400,
    height: 200,
    paint: (c: WarDocumentViewerPaintContext) => {
      if (!isPreview(c)) throw new DOMException('stop', 'AbortError');
    },
  };
  const el = await makeViewer({
    decoders: [pageDecoder([cancelled])],
    progressive: { enabled: true, previewScale: 0.5 },
  });
  await el.load(pdfBytes(1)).catch(() => undefined);
  const canvas =
    el.shadowRoot!.querySelector<HTMLCanvasElement>('.page-frame canvas')!;
  expect(canvas.className).toContain('preview');
  expect(canvas.width).toBe(200);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const slow = {
    width: 400,
    height: 200,
    paint: async (c: WarDocumentViewerPaintContext) => {
      if (isPreview(c)) await gate;
    },
  };
  const second = await makeViewer({
    decoders: [pageDecoder([slow])],
    progressive: { enabled: true },
  });
  const events = collect(second, 'previewrendered');
  const loading = second.load(pdfBytes(1));
  await settle(0);
  release();
  await loading;
  expect(events).toHaveLength(0);
  expect(second.getPageElement(1)!.querySelectorAll('canvas')).toHaveLength(1);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F08 fading only applies under no-preference motion and plain renders do not fade', async () => {
  const fake = fakeCanvas();
  const css = WarDocumentViewer.styles
    .flat()
    .map((s) => (s as { cssText?: string }).cssText ?? '')
    .join('');
  expect(css).toMatch(
    /prefers-reduced-motion:\s*no-preference\)\s*\{\s*\.layer-canvas \.fade-in/,
  );
  const el = await openPages([
    { width: 10, height: 10, paint: () => undefined },
  ]);
  expect(el.getPageElement(1)!.querySelector('canvas')!.className).toBe('');
  const faded = await openPages(
    [{ width: 10, height: 10, paint: () => undefined }],
    {
      progressive: { enabled: true, fade: false },
    },
  );
  expect(faded.getPageElement(1)!.querySelector('canvas')!.className).toBe('');
  fake.restore();
});

const workerOn = (
  extra: Record<string, unknown> = {},
): Record<string, unknown> => ({
  enabled: true,
  src: '/same-origin/render-worker.js',
  ...extra,
});

test('DOCU-A03-F09 workerready fires before the first page, parsing happens in the worker and the main thread skips it', async () => {
  FakeWorker.reset();
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const parsed: unknown[] = [];
  let mainParses = 0;
  const page = {
    width: 50,
    height: 50,
    parse: () => void (mainParses += 1),
    workerPayload: () => ({ bytes: 1 }),
    paint: (c: WarDocumentViewerPaintContext) => void parsed.push(c.parsed),
  };
  const el = await makeViewer({
    decoders: [pageDecoder([page, page])],
    worker: workerOn({ useOffscreenCanvas: false }),
  });
  const log = collect(el, 'workerready', 'pagerendered');
  await el.load(pdfBytes(2));
  expect(log.map((e) => e.name)).toEqual([
    'workerready',
    'pagerendered',
    'pagerendered',
  ]);
  expect(log[0]!.detail).toEqual({ src: '/same-origin/render-worker.js' });
  expect(FakeWorker.instances).toHaveLength(1);
  expect(FakeWorker.instances[0]!.url).toBe('/same-origin/render-worker.js');
  expect(parsed).toEqual([{ page: 1 }, { page: 2 }]);
  expect(mainParses).toBe(0);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F09 with OffscreenCanvas the worker draws the transferred canvas and the page never paints on the main thread', async () => {
  FakeWorker.reset();
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const proto = HTMLCanvasElement.prototype as unknown as {
    transferControlToOffscreen?: () => unknown;
  };
  const marker = { offscreen: true };
  proto.transferControlToOffscreen = () => marker;
  let painted = 0;
  const page = {
    width: 50,
    height: 50,
    workerPayload: () => 'bytes',
    paint: () => void (painted += 1),
  };
  const el = await openPages([page], { worker: workerOn() });
  const sent = FakeWorker.instances[0]!;
  expect(sent.messages[0]).toMatchObject({ type: 'render', page: 1, scale: 1 });
  expect(sent.transfers[0]).toEqual([marker]);
  expect(painted).toBe(0);
  expect(el.getPageElement(1)!.querySelector('canvas')).not.toBeNull();
  delete proto.transferControlToOffscreen;
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F09 destroying the viewer terminates its worker and a shared worker lives until its last viewer is gone', async () => {
  FakeWorker.reset();
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const page = {
    width: 10,
    height: 10,
    workerPayload: () => 1,
    paint: () => undefined,
  };
  const own = await openPages([page], { worker: workerOn() });
  own.destroy();
  expect(FakeWorker.instances[0]!.terminated).toBe(true);
  FakeWorker.reset();
  const a = await openPages([page], { worker: workerOn({ shared: true }) });
  const b = await openPages([page], { worker: workerOn({ shared: true }) });
  expect(FakeWorker.instances).toHaveLength(1);
  a.destroy();
  expect(FakeWorker.instances[0]!.terminated).toBe(false);
  b.destroy();
  expect(FakeWorker.instances[0]!.terminated).toBe(true);
  fake.restore();
  vi.unstubAllGlobals();
});

const workerPage = (
  painted: { n: number },
  extra: Record<string, unknown> = {},
): Record<string, unknown> => ({
  width: 50,
  height: 50,
  workerPayload: () => 1,
  paint: () => void (painted.n += 1),
  ...extra,
});

test('DOCU-A03-F10 a blocked worker falls back to the main thread once per viewer with the reason', async () => {
  FakeWorker.reset();
  FakeWorker.behaviour = { mode: 'throw', throwName: 'SecurityError' };
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const painted = { n: 0 };
  const el = await makeViewer({
    decoders: [pageDecoder([workerPage(painted), workerPage(painted)])],
    worker: workerOn(),
  });
  const log = collect(el, 'renderfallback', 'workererror', 'pagerendered');
  await el.load(pdfBytes(2));
  expect(painted.n).toBe(2);
  expect(log.filter((e) => e.name === 'renderfallback')).toHaveLength(1);
  expect(log.find((e) => e.name === 'renderfallback')!.detail['reason']).toBe(
    'blocked',
  );
  expect(log.filter((e) => e.name === 'workererror')).toHaveLength(1);
  await el.reload();
  expect(log.filter((e) => e.name === 'renderfallback')).toHaveLength(1);
  expect(log.filter((e) => e.name === 'pagerendered')).toHaveLength(4);
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F10 the error policy attempts no rendering and reports a stable error code', async () => {
  FakeWorker.reset();
  FakeWorker.behaviour = { mode: 'script-error' };
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const painted = { n: 0 };
  const el = await makeViewer({
    decoders: [pageDecoder([workerPage(painted)])],
    worker: workerOn({ fallback: 'error' }),
  });
  const log = collect(el, 'rendererror', 'renderfallback', 'workererror');
  await el.load(pdfBytes(1));
  expect(painted.n).toBe(0);
  expect(log.map((e) => e.name)).toEqual(['workererror', 'rendererror']);
  expect(log[1]!.detail).toMatchObject({ code: 'worker-unavailable', page: 1 });
  expect(
    el
      .getPageElement(1)!
      .querySelector('.page-error')!
      .getAttribute('data-code'),
  ).toBe('worker-unavailable');
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F10 a worker that crashes mid-document switches to the main thread without reloading', async () => {
  FakeWorker.reset();
  FakeWorker.behaviour = { mode: 'hang' };
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const painted = { n: 0 };
  const el = await makeViewer({
    decoders: [pageDecoder([workerPage(painted)])],
    worker: workerOn({ useOffscreenCanvas: false }),
  });
  const log = collect(el, 'renderfallback', 'workererror', 'loadstart');
  const loading = el.load(pdfBytes(1));
  await settle(5);
  FakeWorker.instances[0]!.crash();
  await loading;
  expect(painted.n).toBe(1);
  expect(log.map((e) => e.name)).toEqual([
    'loadstart',
    'workererror',
    'renderfallback',
  ]);
  expect(log[1]!.detail['reason']).toBe('crashed');
  fake.restore();
  vi.unstubAllGlobals();
});

test('DOCU-A03-F10 fallback rendering yields to the event loop at the configured interval, and 0 yields every time', async () => {
  FakeWorker.reset();
  FakeWorker.behaviour = { mode: 'throw' };
  vi.stubGlobal('Worker', FakeWorker);
  const fake = fakeCanvas();
  const painted = { n: 0 };
  const chunky = workerPage(painted, {
    paint: async (c: WarDocumentViewerPaintContext) => {
      for (let i = 0; i < 4; i += 1) await c.yieldToEventLoop();
    },
  });
  const every = await openPages([chunky], {
    worker: workerOn(),
    yieldInterval: 0,
  });
  expect(every.getRenderDiagnostics().yields).toBeGreaterThanOrEqual(4);
  const rare = await openPages([chunky], {
    worker: workerOn(),
    yieldInterval: 60_000,
  });
  expect(rare.getRenderDiagnostics().yields).toBeLessThanOrEqual(2);
  fake.restore();
  vi.unstubAllGlobals();
});
