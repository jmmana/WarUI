import { describe, expect, it } from 'vitest';
import {
  gridImportTheme,
  gridThemeFromShareFragment,
  gridThemeShareFragment,
  gridThemeToCss,
  gridThemeToJson,
  gridThemeToTailwind,
} from './theme-builder-model.js';

const defaults = {
  '--war-color-accent': 'var(--a)',
  '--war-grid-border-color': 'var(--b)',
};
const custom = {
  '--war-color-accent': 'var(--z)',
  '--war-grid-border-color': 'var(--b)',
};
describe('theme builder model', () => {
  it('round trips css and json', () => {
    expect(gridImportTheme(gridThemeToCss(custom))).toEqual(custom);
    expect(gridImportTheme(gridThemeToJson(custom))).toEqual(custom);
  });
  it('share fragment has only changed tokens', () => {
    const f = gridThemeShareFragment(custom, defaults);
    expect(decodeURIComponent(f)).toBe('--war-color-accent=var(--z)');
    expect(gridThemeFromShareFragment(f, defaults)).toEqual(custom);
  });
  it('tailwind export', () =>
    expect(gridThemeToTailwind(custom)).toContain(
      "'accent': 'var(--war-color-accent)'",
    ));
});
