import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as tool from './api-diff.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as warApi from './war-api.mjs';

describe('material api diff tool', () => {
  it('splits names into native, extra and missing with aliases', () => {
    const lookup = tool.buildAliasLookup([['error', 'invalid']]);
    const result = tool.compareNames(
      ['invalid', 'Open', 'extra'],
      ['error', 'open', 'quick'],
      lookup,
    );
    expect(result).toEqual({
      native: ['Open', 'invalid'],
      extra: ['extra'],
      missing: ['quick'],
    });
  });

  it('normalizes event names', () => {
    expect(tool.normalizeName('war-before-open')).toBe('beforeopen');
  });

  it('reads properties from features and the class of the button', () => {
    const api = warApi.extractWarApi('button');
    expect(api.properties.map((p: { name: string }) => p.name)).toContain(
      'variant',
    );
    expect(api.slots).toContain('start');
  });
});
