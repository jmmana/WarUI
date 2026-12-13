import { describe, expect, it, vi } from 'vitest';
import {
  multiSelectAdd,
  multiSelectApplyBeforeChange,
  multiSelectClear,
  multiSelectDedupe,
  multiSelectModeSwitch,
  multiSelectMove,
  multiSelectRemove,
  multiSelectResolveLabels,
  multiSelectRoundTrip,
} from './ms-value.js';

type Rec = { t: string; c: string };
const eq = (a: unknown, b: unknown) =>
  (a as Rec).t === (b as Rec).t && (a as Rec).c === (b as Rec).c;

describe('ms-value', () => {
  it('compares with a custom equality (F06)', () => {
    const list = [{ t: 'a', c: '1' }];
    expect(multiSelectAdd(list, { t: 'a', c: '1' }, eq)).toBe(list);
    expect(multiSelectAdd(list, { t: 'a', c: '2' }, eq)).toHaveLength(2);
    expect(
      multiSelectDedupe(
        [
          { t: 'a', c: '1' },
          { t: 'a', c: '1' },
        ],
        eq,
      ),
    ).toHaveLength(1);
  });
  it('keeps identity and never mutates (F23)', () => {
    const list = Object.freeze([1, 2]);
    expect(multiSelectRemove(list, 9)).toBe(list);
    expect(multiSelectRemove(list, 1)).toEqual([2]);
    expect(multiSelectDedupe(list)).toBe(list);
  });
  it('protects locked values (F21)', () => {
    const lock = (v: number) => v === 1;
    expect(multiSelectRemove([1, 2], 1, { isLocked: lock })).toEqual([1, 2]);
    expect(multiSelectClear([1, 2, 3], lock)).toEqual([1]);
    const only = [1];
    expect(multiSelectClear(only, lock)).toBe(only);
  });
  it('vetoes or substitutes changes (F19)', () => {
    const cb = vi.fn(() => false as const);
    expect(multiSelectApplyBeforeChange([1], [1, 2], 'select', cb)).toEqual([
      1,
    ]);
    expect(
      multiSelectApplyBeforeChange([1], [1, 2], 'select', () => [9]),
    ).toEqual([9]);
    expect(multiSelectApplyBeforeChange([1], [1, 2], 'select')).toEqual([1, 2]);
  });
  it('reorders (F11)', () => {
    expect(multiSelectMove(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(multiSelectMove(['a', 'b'], 1, 9)).toEqual(['a', 'b']);
    const l = ['a'];
    expect(multiSelectMove(l, 5, 0)).toBe(l);
  });
  it('round-trips and flags lossy pairs (F16)', () => {
    const ok = multiSelectRoundTrip(
      ['a', 'b'],
      (v) => v.join(','),
      (s) => s.split(','),
    );
    expect(ok.lossless).toBe(true);
    const bad = multiSelectRoundTrip(
      ['a,b'],
      (v) => v.join(','),
      (s) => s.split(','),
    );
    expect(bad.lossless).toBe(false);
  });
  it('resolves labels without touching keys (F14)', async () => {
    const keys = ['k1'];
    const r = await multiSelectResolveLabels(keys, () =>
      Promise.resolve(new Map([['k1', 'One']])),
    );
    expect(r.keys).toBe(keys);
    expect(r.labels.get('k1')).toBe('One');
  });
  it('detects controlled switches (F22)', () => {
    expect(multiSelectModeSwitch(false, undefined).warning).toBeNull();
    expect(multiSelectModeSwitch(false, [1]).warning).toContain(
      'uncontrolled to controlled',
    );
  });
});
