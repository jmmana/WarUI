import { describe, expect, it } from 'vitest';
import { createLineageStore } from './cell-lineage.js';

const provider = (_r: string, f: string) =>
  Promise.resolve(
    f === 'total'
      ? { formula: 'net + tax', dependsOn: ['net', 'tax'] }
      : f === 'net'
        ? { source: 'erp', dependsOn: ['gross'] }
        : f === 'gross'
          ? { source: 'erp' }
          : undefined,
  );

describe('createLineageStore', () => {
  it('lists formula and dependencies loaded on demand', async () => {
    const s = createLineageStore(provider);
    const asked: string[] = [];
    s.onLineageRequested((_r, f) => asked.push(f));
    const e = await s.getCellLineage('r1', 'total');
    expect(e?.formula).toBe('net + tax');
    expect(e?.dependsOn).toEqual(['net', 'tax']);
    expect(asked).toEqual(['total']);
  });
  it('appends edits to the history', async () => {
    const s = createLineageStore(provider);
    s.recordEdit('r1', 'net', { user: 'ada', at: 1, from: 1, to: 2 });
    const e = await s.getCellLineage('r1', 'net');
    expect(e?.history).toHaveLength(1);
    expect(e?.source).toBe('erp');
  });
  it('walks dependency chains up to a depth', async () => {
    const s = createLineageStore(provider);
    expect(await s.inputsOf('r1', 'total')).toEqual(['net', 'tax', 'gross']);
    expect(await s.inputsOf('r1', 'total', 1)).toEqual(['net', 'tax']);
  });
  it('returns undefined without lineage and drops deleted rows', async () => {
    const s = createLineageStore();
    expect(await s.getCellLineage('r1', 'x')).toBeUndefined();
    s.recordEdit('r1', 'x', { user: 'u', at: 1, from: 0, to: 1 });
    s.dropRow('r1');
    expect(await s.getCellLineage('r1', 'x')).toBeUndefined();
  });
});
