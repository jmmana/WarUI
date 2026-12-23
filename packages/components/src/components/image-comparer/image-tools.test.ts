// Format detection, EXIF reading and tile maths of the image comparer.
import { describe, expect, it, vi } from 'vitest';
import {
  levelFor,
  readExif,
  sniffFormat,
  TileCache,
  tileLevels,
  visibleTiles,
  type WarTileSource,
} from './image-tools.js';

type Entry = [tag: number, type: number, count: number, value: number[]];

/** A JPEG with an EXIF block: the main entries, the exif entries and the GPS entries. */
function makeJpeg(little: boolean): ArrayBuffer {
  const tiff = new Uint8Array(600);
  const view = new DataView(tiff.buffer);
  view.setUint16(0, little ? 0x4949 : 0x4d4d);
  view.setUint16(2, 42, little);
  view.setUint32(4, 8, little);
  let spare = 300;
  const text = (s: string) => [...s, '\0'].map((c) => c.charCodeAt(0));
  const short = (n: number) => {
    const out = new DataView(new ArrayBuffer(4));
    out.setUint16(0, n, little);
    return [...new Uint8Array(out.buffer)];
  };
  const long = (...all: number[]) => {
    const out = new DataView(new ArrayBuffer(all.length * 4));
    all.forEach((n, i) => out.setUint32(i * 4, n, little));
    return [...new Uint8Array(out.buffer)];
  };
  const write = (at: number, entries: Entry[]) => {
    view.setUint16(at, entries.length, little);
    entries.forEach(([tag, type, count, value], i) => {
      const o = at + 2 + i * 12;
      view.setUint16(o, tag, little);
      view.setUint16(o + 2, type, little);
      view.setUint32(o + 4, count, little);
      if (value.length <= 4) tiff.set(value, o + 8);
      else {
        view.setUint32(o + 8, spare, little);
        tiff.set(value, spare);
        spare += value.length;
      }
    });
  };
  const ascii = (tag: number, s: string): Entry => [
    tag,
    2,
    s.length + 1,
    text(s),
  ];
  const degrees = (tag: number, d: number, m: number, s: number): Entry => [
    tag,
    5,
    3,
    long(d, 1, m, 1, s, 1),
  ];
  write(8, [
    ascii(0x010f, 'Acme'),
    ascii(0x0110, 'Model 1'),
    [0x0112, 3, 1, short(6)],
    ascii(0x0132, '2024:01:02 03:04:05'),
    [0x8769, 4, 1, long(120)],
    [0x8825, 4, 1, long(180)],
  ]);
  write(120, [
    [0xa002, 3, 1, short(640)],
    [0xa003, 4, 1, long(480)],
  ]);
  write(180, [
    ascii(1, 'S'),
    degrees(2, 6, 30, 0),
    ascii(3, 'W'),
    degrees(4, 75, 15, 36),
  ]);
  const head = [0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xe1];
  const size = tiff.length + 8;
  return new Uint8Array([
    ...head,
    size >> 8,
    size & 255,
    ...text('Exif'),
    0,
    ...tiff,
  ]).buffer;
}

describe('image metadata', () => {
  it('knows a format from its first bytes', () => {
    expect(sniffFormat(new Uint8Array([0xff, 0xd8, 0xff, 1]))).toBe(
      'image/jpeg',
    );
    expect(sniffFormat(new Uint8Array([0x89, 0x50, 0x4e]))).toBe('image/png');
    expect(sniffFormat(new Uint8Array([1, 2, 3]))).toBeUndefined();
  });

  it.each([true, false])(
    'reads camera, date, size and place in either byte order (little: %s)',
    (little) => {
      expect(readExif(makeJpeg(little))).toEqual({
        camera: 'Acme Model 1',
        orientation: 6,
        taken: '2024:01:02 03:04:05',
        width: 640,
        height: 480,
        location: '-6.50000, -75.26000',
      });
    },
  );

  it('returns nothing for another format or a damaged block', () => {
    expect(readExif(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer)).toEqual(
      {},
    );
    expect(readExif(new ArrayBuffer(1))).toEqual({});
    expect(readExif(makeJpeg(true).slice(0, 40))).toEqual({});
  });
});

describe('image tiles', () => {
  const source: WarTileSource = {
    width: 1024,
    height: 512,
    tileSize: 256,
    url: (level, x, y) => `${level}/${x}-${y}.png`,
  };

  it('picks a sharper level as the picture is enlarged', () => {
    expect(tileLevels(source)).toBe(3);
    expect(levelFor(source, 256, 1)).toBe(2);
    expect(levelFor(source, 256, 2)).toBe(1);
    expect(levelFor(source, 256, 8)).toBe(0);
    expect(levelFor(source, 16, 1)).toBe(2);
  });

  it('asks only for the tiles that cover the window', () => {
    const tiles = visibleTiles(source, 0, { x0: 0, y0: 0, x1: 0.3, y1: 0.4 });
    expect(tiles.map((t) => t.url)).toEqual(['0/0-0.png', '0/1-0.png']);
    expect(tiles[1]).toMatchObject({ left: 0.25, top: 0, w: 0.25, h: 0.5 });
  });

  it('drops the least recently used entry over the limit', () => {
    const cache = new TileCache<number>(2);
    const dropped = vi.fn();
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.get('a')).toBe(1);
    cache.set('c', 3, dropped);
    expect(dropped).toHaveBeenCalledWith(2);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.size).toBe(2);
  });
});
