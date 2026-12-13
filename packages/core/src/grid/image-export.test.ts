import { describe, expect, it } from 'vitest';
import {
  exportImage,
  isPng,
  planImageTiles,
  checkServiceUrl,
  ImageExportError,
  type ImageExportDeps,
} from './image-export.js';

const png = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1,
]);
const deps = (extra: Partial<ImageExportDeps> = {}): ImageExportDeps => ({
  rowCount: 1000,
  visibleRange: { from: 10, to: 29 },
  rowHeight: 20,
  width: 800,
  ...extra,
});

describe('GRID-A20-F38 PNG image export', () => {
  it('splits large grids into several tiles and honours scale and scope', () => {
    const all = planImageTiles({ format: 'png', maxTilePixels: 4000 }, deps());
    expect(all).toHaveLength(5);
    expect(all[0]).toMatchObject({ fromRow: 0, toRow: 199, height: 4000 });
    expect(all.at(-1)?.toRow).toBe(999);
    const visible = planImageTiles(
      { format: 'png', scope: 'visible', scale: 2 },
      deps(),
    );
    expect(visible).toEqual([
      { index: 0, fromRow: 10, toRow: 29, width: 1600, height: 800, scale: 2 },
    ]);
    expect(() => planImageTiles({ format: 'png', scale: 9 }, deps())).toThrow(
      ImageExportError,
    );
    expect(() =>
      planImageTiles({ format: 'png', scope: { from: 5, to: 5000 } }, deps()),
    ).toThrow(ImageExportError);
  });
  it('waits for fonts, then renders every tile with the theme', async () => {
    const order: string[] = [];
    const out = await exportImage(
      { format: 'png', theme: 'dark', maxTilePixels: 10000 },
      deps({
        fontsReady: () => Promise.resolve(void order.push('fonts')),
        renderTile: (t, th) =>
          Promise.resolve(
            (order.push(
              `tile${t.index}:${typeof th === 'string' ? th : th.name}`,
            ),
            png),
          ),
      }),
    );
    expect(order).toEqual(['fonts', 'tile0:dark', 'tile1:dark']);
    expect(out.every(isPng)).toBe(true);
  });
  it('service mode calls only the configured URL', async () => {
    const urls: string[] = [];
    const out = await exportImage(
      {
        format: 'png',
        serviceUrl: 'https://img.example.com/render',
        scope: 'visible',
      },
      deps({
        snapshotHtml: () => '<table></table>',
        fetch: (u) =>
          Promise.resolve(
            (urls.push(u),
            {
              ok: true,
              arrayBuffer: () => Promise.resolve(png.buffer),
            }),
          ),
      }),
    );
    expect(urls).toEqual(['https://img.example.com/render']);
    expect(out).toHaveLength(1);
    expect(() => checkServiceUrl('javascript:alert(1)')).toThrow(
      ImageExportError,
    );
    await expect(
      exportImage({ format: 'png', serviceUrl: 'file:///x' }, deps()),
    ).rejects.toBeInstanceOf(ImageExportError);
    await expect(exportImage({ format: 'png' }, deps())).rejects.toMatchObject({
      code: 'renderer',
    });
  });
});
