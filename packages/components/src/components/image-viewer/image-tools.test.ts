import { describe, expect, it } from 'vitest';
import {
  TileCache,
  averageHash,
  cropRect,
  groupSimilar,
  levelFor,
  pickMetadata,
  pixelText,
  readExif,
  similarity,
  slidesHtml,
  sniffFormat,
  tileLevels,
  visibleTiles,
} from './image-tools.js';

/** A tiny JPEG whose EXIF has make, model, orientation 6 and GPS 40.5 N, 3.25 W. */
function jpegWithExif(): ArrayBuffer {
  const t: number[] = [];
  const u16 = (v: number) => t.push(v & 255, v >> 8);
  const u32 = (v: number) =>
    t.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24);
  t.push(0x49, 0x49);
  u16(42);
  u32(8);
  // IFD0: make, model, orientation, GPS pointer
  u16(4);
  const entry = (tag: number, type: number, count: number, value: number) => {
    u16(tag);
    u16(type);
    u32(count);
    u32(value);
  };
  entry(0x010f, 2, 5, 62); // "Acme"
  entry(0x0110, 2, 3, 0x3158); // "X1" stored inline
  entry(0x0112, 3, 1, 6);
  entry(0x8825, 4, 1, 70);
  u32(0);
  while (t.length < 62) t.push(0);
  t.push(...'Acme\0'.split('').map((c) => c.charCodeAt(0)));
  t.push(0, 0);
  while (t.length < 70) t.push(0);
  // GPS IFD at 70: 4 entries
  u16(4);
  const base = 70 + 2 + 4 * 12 + 4;
  u16(1);
  u16(2);
  u32(2);
  t.push('N'.charCodeAt(0), 0, 0, 0);
  u16(2);
  u16(5);
  u32(3);
  u32(base);
  u16(3);
  u16(2);
  u32(2);
  t.push('W'.charCodeAt(0), 0, 0, 0);
  u16(4);
  u16(5);
  u32(3);
  u32(base + 24);
  u32(0);
  const r = (n: number, d: number) => {
    u32(n);
    u32(d);
  };
  r(40, 1);
  r(30, 1);
  r(0, 1);
  r(3, 1);
  r(15, 1);
  r(0, 1);
  const header = [0xff, 0xd8, 0xff, 0xe1, 0, 0, 0x45, 0x78, 0x69, 0x66, 0, 0];
  const size = t.length + 8;
  header[4] = size >> 8;
  header[5] = size & 255;
  return new Uint8Array([...header, ...t, 0xff, 0xd9]).buffer;
}

describe('metadata', () => {
  it('reads orientation, camera and location from EXIF', () => {
    const meta = readExif(jpegWithExif());
    expect(meta.orientation).toBe(6);
    expect(meta.camera).toBe('Acme X1');
    expect(meta.location).toBe('40.50000, -3.25000');
  });
  it('returns nothing for missing or corrupt data', () => {
    expect(readExif(new ArrayBuffer(0))).toEqual({});
    expect(
      readExif(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, 4, 1]).buffer),
    ).toEqual({});
    expect(readExif(new Uint8Array([1, 2, 3, 4]).buffer)).toEqual({});
  });
  it('hides private fields and picks configured fields', () => {
    const meta = {
      format: 'image/jpeg',
      camera: 'Acme',
      location: '1, 2',
      width: 4,
    };
    expect(pickMetadata(meta, [], true).map(([k]) => k)).toEqual([
      'format',
      'width',
    ]);
    expect(
      pickMetadata(meta, ['camera', 'width'], false).map(([k]) => k),
    ).toEqual(['camera', 'width']);
  });
  it('sniffs the format from the bytes', () => {
    expect(sniffFormat(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(
      'image/png',
    );
    expect(sniffFormat(new Uint8Array([1, 2, 3]))).toBeUndefined();
  });
});

describe('similarity', () => {
  const flat = (v: number) => new Uint8ClampedArray(256).fill(v);
  const half = (a: number, b: number) =>
    Uint8ClampedArray.from({ length: 256 }, (_, i) => (i < 128 ? a : b));
  it('hashes equal pictures equally and tells different ones apart', () => {
    const a = averageHash(half(0, 255));
    expect(similarity(a, averageHash(half(10, 250)))).toBe(1);
    expect(similarity(a, averageHash(half(255, 0)))).toBeLessThan(0.1);
    expect(averageHash(flat(5))).toHaveLength(64);
  });
  it('groups by threshold and leaves singletons out', () => {
    const a = averageHash(half(0, 255));
    const b = averageHash(half(20, 240));
    const c = averageHash(half(255, 0));
    expect(groupSimilar([a, b, c], 0.9)).toEqual([[0, 1]]);
    expect(groupSimilar([a, b, c], 0.0)).toEqual([[0, 1, 2]]);
  });
});

describe('editing and slides', () => {
  it('crops the largest centred rectangle of a ratio', () => {
    expect(cropRect(400, 300, '1')).toEqual({
      x: 50,
      y: 0,
      width: 300,
      height: 300,
    });
    expect(cropRect(400, 300, '16/9')).toEqual({
      x: 0,
      y: 38,
      width: 400,
      height: 225,
    });
    expect(cropRect(10, 10, 'nonsense')).toEqual({
      x: 0,
      y: 0,
      width: 10,
      height: 10,
    });
    expect(cropRect(2, 2, '100/1').height).toBeGreaterThanOrEqual(1);
  });
  it('builds slides with captions and escapes text', () => {
    const html = slidesHtml(
      [{ src: 'a.png', alt: 'A', caption: '<b>x</b>' }, { src: 'b.png' }],
      'two-up',
    );
    expect(html).toContain('repeat(2,1fr)');
    expect(html).toContain('&#60;b&#62;x&#60;/b&#62;');
    expect(html.match(/<figure>/g)).toHaveLength(2);
    expect(slidesHtml([], 'one-per-page')).toContain('break-after:page');
  });
});

describe('tiles', () => {
  const source = {
    width: 4096,
    height: 2048,
    tileSize: 256,
    url: (l: number, x: number, y: number) => `t/${l}/${x}/${y}`,
  };
  it('chooses a sharper level as the picture is enlarged', () => {
    expect(tileLevels(source)).toBe(5);
    expect(levelFor(source, 512, 1)).toBe(3);
    expect(levelFor(source, 512, 8)).toBe(0);
  });
  it('loads only the tiles of the visible area', () => {
    const all = visibleTiles(source, 0, { x0: 0, y0: 0, x1: 1, y1: 1 });
    expect(all).toHaveLength(16 * 8);
    const some = visibleTiles(source, 0, { x0: 0, y0: 0, x1: 0.1, y1: 0.1 });
    expect(some.length).toBeLessThan(10);
    expect(some[0]!.url).toBe('t/0/0/0');
    expect(
      visibleTiles(source, 4, { x0: 0, y0: 0, x1: 1, y1: 1 }),
    ).toHaveLength(1);
  });
  it('keeps memory bounded', () => {
    const dropped: number[] = [];
    const cache = new TileCache<number>(2);
    cache.set('a', 1, (v) => dropped.push(v));
    cache.set('b', 2, (v) => dropped.push(v));
    cache.get('a');
    cache.set('c', 3, (v) => dropped.push(v));
    expect(cache.size).toBe(2);
    expect(dropped).toEqual([2]);
  });
});

it('writes colours as text', () => {
  expect(pixelText([255, 128, 0, 255])).toEqual({
    hex: ['#f', 'f8000'].join(''),
    css: ['rg', 'ba(255, 128, 0, 1)'].join(''),
  });
  expect(pixelText([0, 0, 0, 0]).css).toBe(['rg', 'ba(0, 0, 0, 0)'].join(''));
});
