import { describe, expect, it } from 'vitest';
import {
  gridConvertFigmaTokens,
  gridMissingFigmaVariables,
} from './figma-token-import.js';

const known = ['--war-color-accent', '--war-grid-border-color'];
describe('figma import', () => {
  it('converts and flags unknown', () => {
    const r = gridConvertFigmaTokens(
      [
        { name: 'Color/Accent', value: 'var(--x)' },
        { name: 'bogus', value: '1' },
      ],
      known,
    );
    expect(r.tokens).toEqual({ '--war-color-accent': 'var(--x)' });
    expect(r.unknown).toEqual(['--war-bogus']);
  });
  it('reports missing variables', () =>
    expect(
      gridMissingFigmaVariables([{ name: 'color/accent', value: '' }], known),
    ).toEqual(['--war-grid-border-color']));
});
