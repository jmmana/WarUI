import { expect, test } from 'vitest';
import {
  DiagramExportError,
  escapeDiagramXml,
  namespaceDiagramSvgIds,
  readDiagramPngDpi,
  resolveDiagramRasterSize,
  setDiagramPngDpi,
} from './index.js';

// 1x1 transparent PNG.
const PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0),
);

test('DIAG-A15-F09 output size is content size times the scale, rounded up', () => {
  expect(resolveDiagramRasterSize(200, 100, { scale: 3 })).toMatchObject({ width: 600, height: 300, scale: 3, dpi: 288 });
  expect(resolveDiagramRasterSize(200.2, 100, { scale: 1.5 }).width).toBe(301);
  expect(resolveDiagramRasterSize(100, 100, { dpi: 192 })).toMatchObject({ scale: 2, width: 200, dpi: 192 });
});

test('DIAG-A15-F09 exceeding maxPixels throws a documented error', () => {
  expect(() => resolveDiagramRasterSize(5000, 5000, { scale: 2 })).toThrow(DiagramExportError);
  expect(() => resolveDiagramRasterSize(10, 10, { scale: 2, maxPixels: 100 })).toThrow(/lower scale/);
  expect(() => resolveDiagramRasterSize(10, 10, { scale: 0 })).toThrow(DiagramExportError);
});

test('DIAG-A15-F09 the pHYs chunk records the dpi and replaces an earlier one', () => {
  expect(readDiagramPngDpi(PNG)).toBeUndefined();
  const out = setDiagramPngDpi(PNG, 300);
  expect(readDiagramPngDpi(out)).toBe(300);
  expect(readDiagramPngDpi(setDiagramPngDpi(out, 150))).toBe(150);
  expect(out.length).toBe(PNG.length + 21);
  expect(() => setDiagramPngDpi(new Uint8Array(20), 72)).toThrow(/Not a PNG/);
});

test('DIAG-A15-F08 XML special characters are escaped and ids are namespaced', () => {
  expect(escapeDiagramXml(`a<b & "c" 'd'>`)).toBe('a&lt;b &amp; &quot;c&quot; &apos;d&apos;&gt;');
  const svg = '<defs><linearGradient id="g"/></defs><rect fill="url(#g)"/><use href="#g"/><rect fill="url(#other)"/>';
  const out = namespaceDiagramSvgIds(svg, 'x1-');
  expect(out).toContain('id="x1-g"');
  expect(out).toContain('url(#x1-g)');
  expect(out).toContain('href="#x1-g"');
  expect(out).toContain('url(#other)');
});
