import { afterEach, expect, test } from 'vitest';
import {
  collect,
  makeViewer,
  openPages,
  pageDecoder,
  part,
  pdfBytes,
} from './viewer-test-kit.js';
import { WarDocumentViewer } from './war-document-viewer.js';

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
