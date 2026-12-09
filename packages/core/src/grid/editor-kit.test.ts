import { describe, expect, it, vi } from 'vitest';
import {
  applyEditMask,
  createEditStore,
  createSuggestionLoader,
  editOptionsFromValues,
  formatColorEdit,
  matchesEditTrigger,
  nextEditCell,
  parseCurrencyEdit,
  parseDateRangeEdit,
  parseDurationEdit,
  parseTextEdit,
  parseTimeEdit,
  resolveEditorType,
  saveEditChange,
  stepEditValue,
} from './editor-kit.js';

const rows = () => [
  { id: '1', name: 'Ada', age: 30 },
  { id: '2', name: 'Bo', age: 40 },
];

describe('editor kit (GRID-A14)', () => {
  it('F02/F48 matches edit triggers', () => {
    expect(matchesEditTrigger({ type: 'keydown', key: 'a' }, ['typing'])).toBe(
      true,
    );
    expect(
      matchesEditTrigger({ type: 'keydown', key: 'Enter' }, ['typing']),
    ).toBe(false);
    expect(matchesEditTrigger({ type: 'click' }, ['singleClick'])).toBe(true);
  });
  it('F03/F35 navigates between editable cells', () => {
    const settings = {
      rows: 2,
      cols: 3,
      isEditable: (_: number, c: number) => c !== 0,
    };
    expect(nextEditCell({ row: 0, col: 2 }, 'Tab', settings)).toEqual({
      row: 1,
      col: 1,
    });
    expect(nextEditCell({ row: 1, col: 2 }, 'Enter', settings)).toBeUndefined();
  });
  it('F04/F06/F13/F14 parses text, money, time and ranges', () => {
    expect(
      parseTextEdit('  ab-cd ', { trim: true, uppercase: true, maxLength: 3 }),
    ).toBe('AB-');
    expect(parseCurrencyEdit('€ 10.456', 'EUR')).toEqual({
      ok: true,
      value: 10.46,
    });
    expect(parseCurrencyEdit('10.4', 'JPY', { minorUnits: true })).toEqual({
      ok: true,
      value: 10,
    });
    expect(parseTimeEdit('930p')).toEqual({ ok: true, value: '21:30' });
    expect(parseTimeEdit('25:00').ok).toBe(false);
    expect(
      parseDateRangeEdit('2025-01-01 – 2025-01-31', { maxDays: 40 }).ok,
    ).toBe(true);
    expect(parseDateRangeEdit('2025-01-02 2025-01-01').ok).toBe(false);
  });
  it('F30/F44/F45/F49/F50/F56/F57/F58 masks, colours, steps, durations and options', () => {
    expect(applyEditMask('a1234567', '(99) 99-99')).toEqual({
      masked: '(12) 34-56',
      raw: '123456',
      complete: true,
    });
    expect(formatColorEdit('FF0000', 'rgb')).toEqual({
      ok: true,
      value: 'rgb(255, 0, 0)',
    });
    expect(formatColorEdit('#000000', 'hex', ['#ffffff']).ok).toBe(false);
    expect(stepEditValue(98, 1, { min: 0, max: 100, step: 5 })).toBe(100);
    expect(
      parseDurationEdit('1d 4h', { storeUnit: 'h', mode: 'working' }),
    ).toEqual({ ok: true, value: 12 });
    expect(parseDurationEdit('soon').ok).toBe(false);
    expect([true, 3, '2025-01-01', 'x'].map(resolveEditorType)).toEqual([
      'checkbox',
      'number',
      'date',
      'text',
    ]);
    expect(
      editOptionsFromValues([{ c: 'b' }, { c: 'a' }, { c: 'b' }], 'c')[1],
    ).toEqual({ value: 'b', count: 2 });
  });
  it('F15/F16/F17/F21/F40 validates a whole row before writing', () => {
    const store = createEditStore({
      rows: rows(),
      isEditable: (row, field) => !(row.id === '2' && field === 'name'),
      validate: (v, _r, f) =>
        f === 'age' && Number(v) < 0 ? 'Too small' : undefined,
    });
    expect(store.update('1', { name: 'Al', age: -1 }).error).toBe('Too small');
    expect(store.find('1')?.name).toBe('Ada');
    expect(store.update('2', { name: 'x' }).ok).toBe(false);
  });
  it('F23/F24/F37/F38/F39/F42/F46/F54 adds, deletes, batches and undoes', async () => {
    const store = createEditStore({ rows: rows() });
    store.add({ name: 'New' }, 0);
    store.update('1', { name: 'Al' });
    store.remove(['2'], { soft: true });
    const batch = store.getBatch();
    expect([
      batch.added.length,
      batch.updated.length,
      batch.deleted.length,
    ]).toEqual([1, 1, 1]);
    expect(await store.saveAll(() => Promise.resolve(['1']))).toEqual(['1']);
    expect(store.isDirty('1', 'name')).toBe(true);
    expect(store.rows()).toHaveLength(2);
    expect(store.clone('1', ['age'])).toEqual({ name: 'Al' });
    store.remove(['1']);
    store.undo();
    expect(store.find('1')).toBeDefined();
    store.discard();
    expect(store.find('1')?.name).toBe('Ada');
  });
  it('F41/F47/F53 mass updates as one undo step and reloads', () => {
    const store = createEditStore({ rows: rows() });
    expect(
      store.massUpdate(['1', '2'], { age: 1 }, (r) => r.id === '2'),
    ).toEqual({ applied: ['1'], skipped: ['2'] });
    store.undo();
    expect(store.find('1')?.age).toBe(30);
    store.reload([{ id: '9', name: 'Z', age: 1 }]);
    expect(store.rows()).toHaveLength(1);
  });
  it('F28/F29/F31 rolls back a failed save', async () => {
    const rollback = vi.fn();
    const states: string[] = [];
    const change = { id: '1', field: 'age', oldValue: 1, newValue: 2 };
    const settings = { rollback, onState: (s: string) => void states.push(s) };
    await saveEditChange(
      change,
      () => Promise.reject(new Error('no')),
      settings,
    );
    await saveEditChange(
      change,
      () => Promise.resolve({ conflict: 3 }),
      settings,
    );
    expect(rollback).toHaveBeenCalledWith(change);
    expect(states).toEqual(['pending', 'error', 'pending', 'conflict']);
  });
  it('F11/F43/F52 debounces and cancels suggestion requests', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn((q: string) => Promise.resolve([q]));
    const seen: unknown[] = [];
    const loader = createSuggestionLoader(fetch, {
      debounceMs: 10,
      onState: (s) => seen.push(...s.items),
    });
    loader.query('a');
    loader.query('ab');
    loader.query('abc');
    await vi.advanceTimersByTimeAsync(20);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(['abc']);
    vi.useRealTimers();
  });
});
