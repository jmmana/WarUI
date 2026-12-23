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
import { createExifJpeg as makeJpeg } from './__fixtures__/exif-jpeg.js';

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
