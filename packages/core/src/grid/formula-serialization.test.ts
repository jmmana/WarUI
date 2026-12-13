import { describe, expect, it } from 'vitest';
import {
  deserializeFormulaEngine,
  serializeFormulaEngine,
} from './formula-serialization.js';

describe('formula serialization', () => {
  const sheets = { S1: { A1: '=SUM(1,2)', A2: '=MYFN(1)' } };
  it('round-trips losslessly', () => {
    const json = serializeFormulaEngine(sheets, { Rate: '0.1' });
    const r = deserializeFormulaEngine(json, new Set(['SUM', 'MYFN']));
    expect(r.snapshot.sheets).toEqual(sheets);
    expect(r.snapshot.names).toEqual({ Rate: '0.1' });
    expect(r.errors).toEqual({});
  });
  it('flags missing custom functions', () => {
    expect(
      deserializeFormulaEngine(serializeFormulaEngine(sheets), new Set(['SUM']))
        .errors,
    ).toEqual({ 'S1!A2': '#NAME?' });
  });
  it('rejects unknown versions', () => {
    expect(() =>
      deserializeFormulaEngine('{"version":9}', new Set()),
    ).toThrow();
  });
});
