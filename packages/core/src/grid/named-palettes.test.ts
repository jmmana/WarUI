import { describe, expect, it } from 'vitest';
import {
  gridResolvePaletteColor,
  gridRestorePalettes,
  gridSerializePalettes,
} from './named-palettes.js';

const palettes = { 'brand-positive': 'var(--brand-ok)' };
describe('named palettes', () => {
  it('resolves references', () =>
    expect(
      gridResolvePaletteColor('palette:brand-positive', palettes).value,
    ).toBe('var(--brand-ok)'));
  it('passes through plain values', () =>
    expect(gridResolvePaletteColor('var(--x)', palettes).value).toBe(
      'var(--x)',
    ));
  it('missing falls back with warning', () =>
    expect(gridResolvePaletteColor('palette:nope', palettes).warning).toContain(
      'nope',
    ));
  it('state round trip', () =>
    expect(gridRestorePalettes(gridSerializePalettes(palettes))).toEqual(
      palettes,
    ));
});
