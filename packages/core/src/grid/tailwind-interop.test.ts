import { describe, expect, it } from 'vitest';
import {
  gridLayeredCss,
  gridResolveClass,
  gridTailwindPreset,
} from './tailwind-interop.js';

describe('tailwind interop', () => {
  it('preset maps tokens', () => {
    const p = gridTailwindPreset();
    expect(p.theme.extend.colors['war-accent']).toBe('var(--war-color-accent)');
    expect(p.darkMode[1]).toContain('data-war-theme');
  });
  it('class string or function', () => {
    expect(gridResolveClass('p-2', { value: 1, rowIndex: 0 })).toBe('p-2');
    expect(
      gridResolveClass((c) => (c.rowIndex % 2 ? 'odd' : 'even'), {
        value: 1,
        rowIndex: 1,
      }),
    ).toBe('odd');
  });
  it('layer wrap', () =>
    expect(gridLayeredCss('a{}')).toBe('@layer warui.grid {\na{}\n}'));
});
