import { describe, expect, it } from 'vitest';
import {
  changedProps,
  clampControl,
  decodeState,
  demoSchema,
  encodeState,
  generateCode,
} from './bar-chart-demo.js';

describe('demo controls', () => {
  it('omits defaults unless show all is on', () => {
    expect(changedProps({})).toEqual({});
    expect(Object.keys(changedProps({}, demoSchema, true))).toHaveLength(3);
    expect(changedProps({ layout: 'stacked' })).toEqual({ layout: 'stacked' });
  });
  it('clamps extremes and survives bad input', () => {
    const pad = demoSchema[1]!;
    expect(clampControl(pad, 9)).toBe(1);
    expect(clampControl(pad, 'x')).toBe(0.2);
  });
  it('generates code per framework', () => {
    expect(generateCode('react', { layout: 'stacked' })).toContain(
      'layout="stacked"',
    );
    expect(generateCode('vue', { barPadding: 0.5 })).toContain(
      ':barPadding="0.5"',
    );
  });
  it('round-trips state and rejects garbage', () => {
    const s = { a: [1, 'é', { b: null }] };
    expect(decodeState(encodeState(s))).toEqual(s);
    expect(decodeState('%E0')).toBeUndefined();
  });
});
