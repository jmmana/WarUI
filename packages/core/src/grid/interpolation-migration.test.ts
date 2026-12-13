import { describe, expect, it } from 'vitest';
import { migrateGridInterpolation } from './interpolation-migration.js';

describe('interpolation migration', () => {
  it('maps default symbols and ui-grid names', () => {
    expect(
      migrateGridInterpolation('<b>{{COL_FIELD}}</b> {{ row.entity.name }}'),
    ).toEqual({ template: '<b>${value}</b> ${row.name}', replaced: 2 });
  });
  it('supports custom symbols', () => {
    expect(
      migrateGridInterpolation('[[ grid.appScope.fmt ]]', {
        start: '[[',
        end: ']]',
      }).template,
    ).toBe('${context.fmt}');
  });
});
