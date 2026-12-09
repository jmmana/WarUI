import { describe, expect, it } from 'vitest';
import { pseudoLocalize, translationCoverage } from './pseudo-localization.js';

describe('pseudo-localization', () => {
  it('accents letters, keeps placeholders and brackets the text', () => {
    expect(pseudoLocalize('Sort {column}', 0)).toBe('[Šöŕţ {column}]');
  });
  it('pads by the expansion ratio', () => {
    expect(pseudoLocalize('abcd', 0.5)).toBe('[àƀçð~~]');
    expect(pseudoLocalize('abcd', -1)).toBe('[àƀçð]');
  });
  it('reports translation coverage', () => {
    const r = translationCoverage(['a', 'b', 'c', 'd'], {
      a: '1',
      b: '2',
      z: '9',
    });
    expect(r.missing).toEqual(['c', 'd']);
    expect(r.unused).toEqual(['z']);
    expect(r.coverage).toBe(0.5);
    expect(translationCoverage([], {}).coverage).toBe(1);
  });
});
