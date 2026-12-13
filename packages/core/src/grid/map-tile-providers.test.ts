import { describe, expect, it } from 'vitest';
import {
  createGridTileProviders,
  gridLatLonToTile,
} from './map-tile-providers.js';

describe('map tile providers', () => {
  it('registers and builds urls within zoom limits', () => {
    const t = createGridTileProviders();
    t.registerTileProvider('osm', {
      url: 'https://t.example/{z}/{x}/{y}.png',
      attribution: 'Example',
      maxZoom: 18,
    });
    expect(t.getTileUrl('osm', 3, 4, 5)).toBe('https://t.example/3/4/5.png');
    expect(t.getTileUrl('osm', 19, 0, 0)).toBeUndefined();
    expect(() =>
      t.registerTileProvider('bad', { url: 'x', attribution: 'a', maxZoom: 1 }),
    ).toThrow();
    expect(() =>
      t.registerTileProvider('bad', {
        url: '{z}{x}{y}',
        attribution: ' ',
        maxZoom: 1,
      }),
    ).toThrow();
  });
  it('converts lat/lon to tiles', () => {
    expect(gridLatLonToTile(0, 0, 1)).toEqual({ x: 1, y: 1 });
    expect(gridLatLonToTile(51.5, -0.12, 10)).toEqual({ x: 511, y: 340 });
  });
});
