import { describe, expect, it } from 'vitest';
import {
  gridChooseRenderer,
  gridRenderPoints,
} from './chart-renderer-fallback.js';

describe('renderer fallback', () => {
  const ok = { webgl: true, canvas: true };
  it('auto picks by point count', () => {
    expect(gridChooseRenderer('auto', ok, 1_000_000).renderer).toBe('webgl');
    expect(gridChooseRenderer('auto', ok, 100).renderer).toBe('canvas');
  });
  it('falls back with reason', () => {
    expect(gridChooseRenderer('webgl', { ...ok, webgl: false }, 10)).toEqual({
      renderer: 'canvas',
      fallback: 'WebGL unavailable',
    });
    expect(
      gridChooseRenderer('webgl', { ...ok, contextLost: true }, 10).fallback,
    ).toBe('WebGL context lost');
  });
  it('same data for both', () =>
    expect(gridRenderPoints([{ x: 1, y: 2 }], 100, 50)).toEqual([
      { x: 100, y: 0 },
    ]));
});
