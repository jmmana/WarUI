import { describe, expect, it } from 'vitest';
import {
  gridPartSelector,
  gridStablePartNames,
  gridTokenParity,
  gridUsesImportant,
} from './adapter-theming.js';

const defaults = {
  '--war-color-accent': 'var(--a)',
  '--war-grid-row-bg': 'var(--r)',
};
describe('adapter theming', () => {
  it('tokens identical across adapters', () =>
    expect(
      gridTokenParity(
        {
          react: { '--war-color-accent': 'var(--x)' },
          vue: { '--war-color-accent': 'var(--x)' },
        },
        defaults,
      ).identical,
    ).toBe(true));
  it('flags divergence', () =>
    expect(
      gridTokenParity(
        { react: { '--war-color-accent': 'var(--x)' }, vue: {} },
        defaults,
      ).differing,
    ).toEqual(['--war-color-accent']));
  it('no important', () => {
    expect(gridUsesImportant('a { color: red !important }')).toBe(true);
    expect(gridUsesImportant('war-grid::part(cell) { padding: 1px }')).toBe(
      false,
    );
  });
  it('parts', () =>
    expect(gridStablePartNames.map(gridPartSelector)[0]).toBe(
      'war-grid::part(header)',
    ));
});
