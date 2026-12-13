import { describe, expect, it } from 'vitest';
import { validateGridConfig } from './config-validator.js';

describe('config validator', () => {
  it('suggests near names for typos', () => {
    const i = validateGridConfig({ columns: [], rowDat: [] });
    expect(i).toEqual([
      {
        code: 'WG-CFG-UNKNOWN',
        path: 'rowDat',
        message: 'Unknown option rowDat',
        suggestion: 'rowData',
      },
    ]);
  });
  it('requires columns unless partial and checks pageSize', () => {
    expect(validateGridConfig({}).map((x) => x.code)).toEqual([
      'WG-CFG-COLUMNS',
    ]);
    expect(validateGridConfig({}, { partial: true })).toEqual([]);
    expect(
      validateGridConfig({ pageSize: 0 }, { partial: true })[0]?.code,
    ).toBe('WG-CFG-PAGESIZE');
  });
});
