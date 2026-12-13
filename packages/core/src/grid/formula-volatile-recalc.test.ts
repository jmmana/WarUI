import { describe, expect, it } from 'vitest';
import { createFormulaRecalcController } from './formula-volatile-recalc.js';

describe('recalc controller', () => {
  it('recalculates volatile cells on tick', () => {
    const calls: string[][] = [];
    const c = createFormulaRecalcController({
      volatile: new Set(['A1']),
      recalc: (x) => calls.push(x),
    });
    c.tick();
    expect(calls).toEqual([['A1']]);
  });
  it('batches updates into one recalculation', () => {
    const calls: string[][] = [];
    const c = createFormulaRecalcController({
      volatile: new Set(),
      recalc: (x) => calls.push(x),
    });
    c.batchUpdate(() => {
      c.markChanged('A1');
      c.markChanged('B1');
    });
    expect(calls).toEqual([['A1', 'B1']]);
  });
  it('waits in manual mode', () => {
    const calls: string[][] = [];
    const c = createFormulaRecalcController({
      mode: 'manual',
      volatile: new Set(),
      recalc: (x) => calls.push(x),
    });
    c.markChanged('A1');
    expect(calls).toEqual([]);
    expect(c.pendingCount).toBe(1);
    c.calculateNow();
    expect(calls).toEqual([['A1']]);
  });
});
