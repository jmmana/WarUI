import { describe, expect, it } from 'vitest';
import {
  alignGrey,
  classifyChanges,
  histogram,
  textDiff,
} from './compare-tools.js';

const W = 48;
const H = 30;
/** A picture of bright rectangles on a dark ground, shifted and scaled on request. */
function scene(dx = 0, dy = 0, scale = 1): Float32Array {
  const out = new Float32Array(W * H).fill(30);
  const rects = [
    [8, 6, 10, 8, 220],
    [26, 14, 12, 9, 160],
    [14, 20, 8, 6, 100],
  ];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const px = (x - W / 2) / scale + W / 2 - dx * W;
      const py = (y - H / 2) / scale + H / 2 - dy * H;
      for (const [rx, ry, rw, rh, v] of rects)
        if (px >= rx! && px < rx! + rw! && py >= ry! && py < ry! + rh!)
          out[y * W + x] = v!;
    }
  return out;
}

describe('alignment', () => {
  it('finds a shift and reports confidence', () => {
    const a = scene();
    const result = alignGrey(a, scene(0.08, -0.06), W, H);
    expect(Math.abs(result.dx - -0.08)).toBeLessThan(0.04);
    expect(Math.abs(result.dy - 0.06)).toBeLessThan(0.05);
    expect(result.confidence).toBeGreaterThan(0.5);
  });
  it('finds a scale', () => {
    const result = alignGrey(scene(), scene(0, 0, 1.1), W, H);
    expect(Math.abs(result.scale - 1 / 1.1)).toBeLessThan(0.05);
  });
  it('is not confident about unrelated images', () => {
    const noise = new Float32Array(W * H).map((_, i) => (i * 7919) % 251);
    expect(alignGrey(scene(), noise, W, H).confidence).toBeLessThan(0.4);
  });
  it('leaves identical images alone', () => {
    expect(alignGrey(scene(), scene(), W, H)).toMatchObject({
      dx: 0,
      dy: 0,
      scale: 1,
    });
  });
});

describe('histogram', () => {
  it('counts brightness in bins', () => {
    const rgba = new Uint8ClampedArray([
      0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255,
    ]);
    const bins = histogram(rgba, 4);
    expect(bins).toEqual([1, 0, 0, 2]);
  });
});

describe('change classes', () => {
  const size = 32;
  const flat = () => new Uint8ClampedArray(size * size * 4).fill(240);
  const block = (
    img: Uint8ClampedArray,
    x0: number,
    y0: number,
    pattern = 0,
  ) => {
    for (let y = y0; y < y0 + 8; y++)
      for (let x = x0; x < x0 + 8; x++) {
        const v = (x + y + pattern) % 2 ? 20 : 120;
        const i = (y * size + x) * 4;
        img[i] = img[i + 1] = img[i + 2] = v;
      }
  };
  it('names added, removed and moved regions', () => {
    const before = flat();
    const after = flat();
    block(before, 0, 0);
    block(after, 16, 16);
    block(after, 24, 0);
    const regions = [
      { x: 0, y: 0, width: 8, height: 8 },
      { x: 16, y: 16, width: 8, height: 8 },
      { x: 24, y: 0, width: 8, height: 8 },
    ];
    const kinds = classifyChanges(before, after, size, regions)
      .map((c) => c.kind)
      .sort();
    expect(kinds).toEqual(['added', 'moved']);
    const moved = classifyChanges(before, after, size, regions).find(
      (c) => c.kind === 'moved',
    )!;
    expect(moved.from).toEqual({ x: 0, y: 0, width: 8, height: 8 });
  });
  it('does not call a dark and a bright block the same object moved', () => {
    const before = flat();
    const after = flat();
    const solid = (
      img: Uint8ClampedArray,
      x0: number,
      y0: number,
      v: number,
    ) => {
      for (let y = y0; y < y0 + 8; y++)
        for (let x = x0; x < x0 + 8; x++) {
          const i = (y * size + x) * 4;
          img[i] = img[i + 1] = img[i + 2] = v;
        }
    };
    solid(before, 0, 0, 20);
    solid(after, 16, 16, 120);
    const kinds = classifyChanges(before, after, size, [
      { x: 0, y: 0, width: 8, height: 8 },
      { x: 16, y: 16, width: 8, height: 8 },
    ]).map((c) => c.kind);
    expect(kinds).not.toContain('moved');
  });
  it('calls a removed region removed', () => {
    const before = flat();
    block(before, 4, 4);
    const out = classifyChanges(before, flat(), size, [
      { x: 4, y: 4, width: 8, height: 8 },
    ]);
    expect(out.map((c) => c.kind)).toEqual(['removed']);
  });
});

describe('text diff', () => {
  it('marks added and removed words', () => {
    expect(textDiff('Total 10 USD', 'Total 12 USD paid')).toEqual(
      [
        { kind: 'same', text: 'Total' },
        { kind: 'added', text: '12' },
        { kind: 'removed', text: '10' },
        { kind: 'same', text: 'USD' },
        { kind: 'added', text: 'paid' },
      ]
        .map((c) => c)
        .sort(() => 0),
    );
  });
  it('handles empty input', () => {
    expect(textDiff('', '')).toEqual([]);
    expect(textDiff('', 'a')).toEqual([{ kind: 'added', text: 'a' }]);
  });
});
