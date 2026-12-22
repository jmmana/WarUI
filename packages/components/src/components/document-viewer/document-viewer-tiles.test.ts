/** DOCU-A03-F07: pages rendered as tiles above the zoom threshold. */
import { afterEach, expect, test, vi } from 'vitest';
import {
  collect,
  fakeCanvas,
  makeViewer,
  pageDecoder,
  part,
  pdfBytes,
} from './viewer-test-kit.js';
import type { WarDocumentViewer } from './war-document-viewer.js';
import './war-document-viewer.js';

afterEach(() => document.body.replaceChildren());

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
