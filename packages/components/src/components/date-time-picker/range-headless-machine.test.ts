import { describe, expect, it, vi } from 'vitest';
import {
  checkConstraints,
  createRangeMachine,
  createRangeContext,
  createTestHarness,
  restoreRangeState,
  serializeRangeState,
  toExternalStore,
} from './exports.js';

describe('range machine', () => {
  it('builds a range from two clicks in any order', () => {
    const machine = createRangeMachine();
    machine.click('2026-03-10');
    expect(machine.getState().anchor).toBe('2026-03-10');
    machine.click('2026-03-05');
    expect(machine.getState().value).toEqual({
      start: '2026-03-05',
      end: '2026-03-10',
    });
    expect(machine.getState().anchor).toBeUndefined();
  });

  it('notifies subscribers and the change callback', () => {
    const onValueChange = vi.fn();
    const machine = createRangeMachine({ onValueChange });
    const listener = vi.fn();
    const stop = machine.subscribe(listener);
    machine.click('2026-01-01');
    machine.hoverDate('2026-01-04');
    expect(machine.getState().hover).toBe('2026-01-04');
    stop();
    machine.reset();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenCalled();
    expect(machine.getState().value).toEqual({});
  });

  it('keeps a controlled value and lets a reducer change the result', () => {
    const machine = createRangeMachine({
      value: { start: '2026-01-01', end: '2026-01-02' },
      stateReducer: (state, change) =>
        change.type === 'hover' ? state : change.changes,
    });
    machine.set({ start: '2026-02-01', end: '2026-02-03' });
    expect(machine.getState().value.start).toBe('2026-01-01');
    machine.hoverDate('2026-05-05');
    expect(machine.getState().hover).toBeUndefined();
  });

  it('refuses changes that break the constraints', () => {
    const machine = createRangeMachine({
      constraints: { min: '2026-01-10', disabled: ['2026-01-20'] },
    });
    machine.set({ start: '2026-01-01', end: '2026-01-03' });
    expect(machine.getState().value).toEqual({});
    machine.set({ start: '2026-01-11', end: '2026-01-12' });
    expect(machine.getState().value.start).toBe('2026-01-11');
  });

  it('exposes an external store snapshot', () => {
    const machine = createRangeMachine({
      defaultValue: { start: '2026-01-01' },
    });
    const store = toExternalStore(machine);
    expect(store.getSnapshot()).toEqual({ start: '2026-01-01' });
    const seen = vi.fn();
    const stop = store.subscribe(seen);
    machine.reset();
    stop();
    expect(seen).toHaveBeenCalledOnce();
  });

  it('runs scripted clicks through the harness', () => {
    const harness = createTestHarness();
    expect(harness.clicks('2026-04-01', '2026-04-04')).toEqual({
      start: '2026-04-01',
      end: '2026-04-04',
    });
  });

  it('creates a context with stable ids', () => {
    const context = createRangeContext();
    expect(context.ids.start).toBe(`${context.ids.root}-start`);
  });
});

describe('range constraints and snapshots', () => {
  const range = { start: '2026-01-10', end: '2026-01-15' };

  it.each([
    [{ min: '2026-01-12' }, 'before-min'],
    [{ max: '2026-01-12' }, 'after-max'],
    [{ disabled: ['2026-01-10'] }, 'disabled-date'],
    [{ disabled: ['2026-01-12'] }, 'disabled-inside'],
    [{ minLength: 10 }, 'too-short'],
    [{ maxLength: 3 }, 'too-long'],
  ] as const)('reports %j as %s', (rules, reason) => {
    expect(checkConstraints(range, rules)).toBe(reason);
  });

  it('accepts a valid range and a half open one', () => {
    expect(checkConstraints(range, { min: '2026-01-01' })).toBeUndefined();
    expect(
      checkConstraints({ start: '2026-01-10' }, { maxLength: 1 }),
    ).toBeUndefined();
  });

  it('round trips a snapshot and rejects bad text', () => {
    const state = { value: range, anchor: '2026-01-10' };
    expect(restoreRangeState(serializeRangeState(state))).toEqual({
      ...state,
      hover: undefined,
    });
    expect(restoreRangeState('nope')).toBeUndefined();
    expect(restoreRangeState('{"v":2,"value":{}}')).toBeUndefined();
  });
});
