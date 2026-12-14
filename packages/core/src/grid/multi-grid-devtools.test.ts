import { describe, expect, it } from 'vitest';
import { createGridDevtoolsRegistry } from './multi-grid-devtools.js';

describe('devtools registry', () => {
  it('lists live grids and unregisters', () => {
    const r = createGridDevtoolsRegistry();
    let rows = 1;
    const off = r.registerForDevtools('b', () => ({
      id: 'b',
      rowCount: rows,
      version: '1',
    }));
    r.registerForDevtools('a', () => ({ id: 'a', rowCount: 0, version: '1' }));
    rows = 9;
    expect(r.snapshot().map((e) => `${e.id}:${e.rowCount}`)).toEqual([
      'a:0',
      'b:9',
    ]);
    off();
    expect(r.snapshot()).toHaveLength(1);
  });
});
