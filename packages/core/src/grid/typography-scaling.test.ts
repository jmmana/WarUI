import { describe, expect, it } from 'vitest';
import {
  gridFitsTextSpacing,
  gridReflowScroll,
  gridRowHeightAtZoom,
  gridRowHeightFromTokens,
} from './typography-scaling.js';

const t = { fontSizeBase: 14, lineHeight: 1.5, density: 1 };
describe('typography scaling', () => {
  it('row height from tokens and density', () => {
    expect(gridRowHeightFromTokens(t)).toBe(29);
    expect(gridRowHeightFromTokens({ ...t, density: 0.8 })).toBe(23);
  });
  it('zoom 200% doubles height, text not clipped', () => {
    const h = gridRowHeightAtZoom(t, 2);
    expect(h).toBe(58);
    expect(h).toBeGreaterThanOrEqual(14 * 2 * 1.5);
  });
  it('text spacing fits', () => expect(gridFitsTextSpacing(t)).toBe(true));
  it('reflow', () =>
    expect(gridReflowScroll(320, 900)).toEqual({
      pageScrollsX: false,
      tableScrollsX: true,
    }));
});
