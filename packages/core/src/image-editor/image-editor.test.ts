import { describe, expect, it } from 'vitest';
import {
  annotationBounds,
  dragAnnotationHandle,
  hitAnnotation,
  moveAnnotation,
} from './annotations.js';
import {
  apply,
  coverScale,
  cropRegion,
  fitSize,
  flipState,
  invert,
  parseRatio,
  ratioRect,
  resizeRect,
  sourceMatrix,
  turnState,
  type Point,
} from './geometry.js';
import { adjustColors, blurPixels, sharpenPixels } from './pixels.js';
import { redactPixels } from './redact.js';
import {
  createEditState,
  neutralAdjustments,
  parseEditState,
  type EditAnnotation,
} from './state.js';

const size = { width: 400, height: 200 };
const close = (a: Point, b: Point) => {
  expect(a[0]).toBeCloseTo(b[0]);
  expect(a[1]).toBeCloseTo(b[1]);
};
const noise = (width: number, height: number) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i++) data[i] = (i * 73 + 31) % 251;
  return data;
};
const box: EditAnnotation = {
  id: 'a',
  type: 'rect',
  x1: 10,
  y1: 10,
  x2: 60,
  y2: 40,
  color: '#000000',
  width: 2,
};

describe('image editor geometry', () => {
  it('turns the frame and inverts the matrix', () => {
    const matrix = sourceMatrix(size, {
      rotate: 90,
      straighten: 0,
      flip: false,
    });
    close(apply(matrix, [0, 0]), [200, 0]);
    close(apply(matrix, [400, 200]), [0, 400]);
    close(apply(invert(matrix), apply(matrix, [37, 91])), [37, 91]);
  });

  it('covers the frame after a fine rotation', () => {
    expect(coverScale(size, 0)).toBe(1);
    const state = { rotate: 0, straighten: 10, flip: false } as const;
    const back = invert(sourceMatrix(size, state));
    for (const corner of [
      [0, 0],
      [400, 0],
      [400, 200],
      [0, 200],
    ] as Point[]) {
      const [x, y] = apply(back, corner);
      expect(x).toBeGreaterThanOrEqual(-1e-6);
      expect(x).toBeLessThanOrEqual(400 + 1e-6);
      expect(y).toBeGreaterThanOrEqual(-1e-6);
      expect(y).toBeLessThanOrEqual(200 + 1e-6);
    }
  });

  it('keeps the crop over the same pixels through turns and flips', () => {
    const start = {
      ...createEditState(),
      straighten: 7,
      crop: { x: 20, y: 30, width: 100, height: 50 },
    };
    const centre = (state: typeof start) => {
      const r = cropRegion(size, state);
      return apply(invert(sourceMatrix(size, state)), [
        r.x + r.width / 2,
        r.y + r.height / 2,
      ]);
    };
    for (const next of [
      turnState(start, size, 1),
      turnState(start, size, -1),
      flipState(start, size, 'x'),
      flipState(start, size, 'y'),
      flipState(turnState(start, size, 1), size, 'x'),
    ])
      close(centre(next as typeof start), centre(start));
    expect(turnState(turnState(start, size, 1), size, -1)).toEqual(start);
    expect(flipState(flipState(start, size, 'y'), size, 'y')).toEqual(start);
  });

  it('locks ratios and stays inside the frame', () => {
    const rect = ratioRect(size, parseRatio('1:1', size));
    expect(rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    const small = resizeRect(rect, 'se', -100, 0, size, 1);
    expect(small).toEqual({ x: 100, y: 0, width: 100, height: 100 });
    const wide = resizeRect(small, 'e', 999, 0, size, 1);
    expect(wide.width).toBe(wide.height);
    expect(wide.y + wide.height).toBeLessThanOrEqual(200);
    expect(resizeRect(rect, 'w', 999, 0, size).width).toBe(1);
    expect(parseRatio('free', size)).toBe(0);
    expect(fitSize(size, 100)).toEqual({ width: 100, height: 50 });
    expect(fitSize(size, Infinity, Infinity, 20000)).toEqual({
      width: 200,
      height: 100,
    });
  });
});

describe('image editor annotations', () => {
  const identity = sourceMatrix(size, createEditState());

  it('hits, moves and resizes', () => {
    expect(hitAnnotation(box, [30, 20], identity, 2)).toBe(true);
    expect(hitAnnotation(box, [90, 20], identity, 2)).toBe(false);
    expect(moveAnnotation(box, 5, -5)).toMatchObject({ x1: 15, y2: 35 });
    expect(dragAnnotationHandle(box, 2, [100, 80])).toMatchObject({
      x1: 10,
      y1: 10,
      x2: 100,
      y2: 80,
    });
    const line = { ...box, type: 'arrow' as const };
    expect(hitAnnotation(line, [35, 25], identity, 3)).toBe(true);
    expect(hitAnnotation(line, [55, 12], identity, 3)).toBe(false);
    expect(annotationBounds(box, identity)).toEqual({
      x: 10,
      y: 10,
      width: 50,
      height: 30,
    });
  });
});

describe('image editor state', () => {
  it('round-trips JSON', () => {
    const state = {
      ...createEditState(),
      rotate: 270 as const,
      annotations: [
        { ...box, type: 'redact' as const, mode: 'solid' as const },
      ],
    };
    expect(parseEditState(JSON.stringify(state))).toEqual(state);
  });

  it('clamps and drops what it does not know', () => {
    const parsed = parseEditState({
      version: 1,
      rotate: 45,
      straighten: 999,
      adjust: { blur: -3, contrast: 'x' },
      annotations: [{ type: 'script' }, { type: 'text', color: 'url(x)' }],
    })!;
    expect(parsed.rotate).toBe(0);
    expect(parsed.straighten).toBe(45);
    expect(parsed.adjust).toEqual(neutralAdjustments());
    expect(parsed.annotations).toHaveLength(1);
    expect(parsed.annotations[0]!.color).toBe('#e11d48');
    expect(parseEditState('nope')).toBeNull();
    expect(parseEditState({ version: 2 })).toBeNull();
  });
});

describe('image editor pixels', () => {
  it('adjusts colours', () => {
    const data = new Uint8ClampedArray([200, 100, 50, 255]);
    adjustColors(data, { ...neutralAdjustments(), grayscale: 100 });
    expect(data[0]).toBe(data[1]);
    expect(data[1]).toBe(data[2]);
    adjustColors(data, { ...neutralAdjustments(), brightness: 100 });
    expect([...data]).toEqual([255, 255, 255, 255]);
  });

  it('blurs and sharpens an edge', () => {
    const edge = () => {
      const data = new Uint8ClampedArray(8 * 4).fill(255);
      for (let x = 0; x < 8; x++) data.fill(x < 4 ? 60 : 180, x * 4, x * 4 + 3);
      return data;
    };
    const soft = edge();
    blurPixels(soft, 8, 1, 1);
    expect(soft[3 * 4]).toBeGreaterThan(60);
    const hard = edge();
    sharpenPixels(hard, 8, 1, 100);
    expect(hard[3 * 4]).toBeLessThan(60);
  });

  it('blurs like a plain box average with repeated edges', () => {
    const data = noise(9, 7);
    const expected = data.slice();
    for (let pass = 0; pass < 3; pass++)
      for (const vertical of [false, true]) {
        const from = expected.slice();
        for (let y = 0; y < 7; y++)
          for (let x = 0; x < 9; x++)
            for (let k = 0; k < 4; k++) {
              let sum = 0;
              for (let d = -2; d <= 2; d++) {
                const px = vertical ? x : Math.min(8, Math.max(0, x + d));
                const py = vertical ? Math.min(6, Math.max(0, y + d)) : y;
                sum += from[(py * 9 + px) * 4 + k]!;
              }
              expected[(y * 9 + x) * 4 + k] = sum / 5;
            }
      }
    blurPixels(data, 9, 7, 2);
    expect(data).toEqual(expected);
  });

  it.each(['solid', 'pixelate'] as const)(
    'redacts (%s) every touched pixel',
    (mode) => {
      const original = noise(32, 32);
      const data = original.slice();
      // Fractional and rotated: pixels only partly covered must go too.
      redactPixels(
        data,
        32,
        32,
        [
          [8.5, 4.2],
          [27.8, 9.5],
          [23.1, 27.7],
          [4.4, 22.3],
        ],
        { mode, color: '#00ff00', block: 16 },
      );
      const at = (x: number, y: number) => [
        ...data.slice((y * 32 + x) * 4, (y * 32 + x) * 4 + 4),
      ];
      for (const [x, y] of [
        [8, 4],
        [27, 9],
        [23, 27],
        [4, 22],
        [16, 16],
      ])
        if (mode === 'solid') expect(at(x!, y!)).toEqual([0, 255, 0, 255]);
        else expect(at(x!, y!)[3]).toBe(255);
      expect(at(0, 0)).toEqual([...original.slice(0, 4)]);
      if (mode === 'pixelate') expect(at(17, 17)).toEqual(at(20, 20));
    },
  );
});
