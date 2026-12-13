import { describe, expect, it } from 'vitest';
import {
  GridFieldChooser,
  gridChooserFieldList,
} from './pivot-field-chooser.js';

const fields = [
  { name: 'region' },
  { name: 'sales', allowedZones: ['values' as const] },
  { name: 'hidden', eligible: false },
  { name: 'region' },
];
const empty = {
  zones: { rows: [], columns: [], values: [], available: ['region', 'sales'] },
};
describe('field chooser', () => {
  it('lists eligible fields once', () =>
    expect(gridChooserFieldList(fields)).toEqual(['region', 'sales']));
  it('forbidden drop changes nothing', () => {
    const c = new GridFieldChooser(fields, empty);
    expect(c.drop('sales', 'rows')).toBe(false);
    expect(c.state).toBe(empty);
  });
  it('defer recomputes only on apply; cancel reverts', () => {
    const c = new GridFieldChooser(fields, empty, { deferUpdates: true });
    c.drop('region', 'rows');
    expect(c.recomputes).toBe(0);
    c.cancel();
    expect(c.pendingState.zones.rows).toEqual([]);
    c.drop('region', 'rows');
    c.apply();
    expect(c.recomputes).toBe(1);
    expect(c.state.zones.rows).toEqual(['region']);
  });
  it('mirrors programmatic config', () => {
    const c = new GridFieldChooser(fields, empty);
    c.setConfig({
      zones: { rows: ['region'], columns: [], values: [], available: [] },
    });
    expect(c.pendingState.zones.rows).toEqual(['region']);
  });
});
