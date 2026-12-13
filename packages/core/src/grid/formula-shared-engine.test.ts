import { describe, expect, it } from 'vitest';
import { createSharedFormulaEngine } from './formula-shared-engine.js';

describe('shared formula engine', () => {
  it('reads across grids', () => {
    const e = createSharedFormulaEngine();
    e.register('sales', { A1: 10 });
    expect(e.read('[sales]A1')).toBe(10);
  });
  it('reports broken references', () => {
    const e = createSharedFormulaEngine();
    const seen: string[] = [];
    e.on((ev) => seen.push(ev.gridId));
    e.register('sales', { A1: 10 });
    e.unregister('sales');
    expect(e.read('[sales]A1')).toBe('#REF!');
    expect(seen).toEqual(['sales']);
  });
});
