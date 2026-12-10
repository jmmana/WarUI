import { describe, expect, it } from 'vitest';
import { createStringTable, interpolate } from './string-overrides.js';

describe('string overrides', () => {
  it('interpolates and keeps unknown placeholders', () => {
    expect(interpolate('{n} of {total}', { n: 2, total: 5 })).toBe('2 of 5');
    expect(interpolate('Hi {who}')).toBe('Hi {who}');
    expect(interpolate('{toString}', {})).toBe('{toString}');
  });
  it('lets one grid override the base strings', () => {
    const base = { rows: '{n} rows' };
    const a = createStringTable(base);
    const b = createStringTable(base, { rows: '{n} registros' });
    expect(a.t('rows', { n: 3 })).toBe('3 rows');
    expect(b.t('rows', { n: 3 })).toBe('3 registros');
    expect(a.t('missing')).toBe('missing');
    b.override({});
    expect(b.t('rows', { n: 1 })).toBe('1 rows');
    expect(b.has('rows')).toBe(true);
  });
});
