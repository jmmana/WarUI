import { describe, expect, it } from 'vitest';
import {
  multiSelectBindingConflicts,
  multiSelectCanonicalChord,
  multiSelectDisplayChord,
  multiSelectEdge,
  multiSelectEscapeStage,
  multiSelectEventChord,
  multiSelectFocusAfterRemoval,
  multiSelectHelpRows,
  multiSelectKeyMessage,
  multiSelectPageStep,
  multiSelectPageTarget,
  multiSelectResolveKey,
  multiSelectStep,
  multiSelectTagMove,
} from './ms-keys.js';

const none = (): boolean => false;

describe('ms-keys navigation', () => {
  it('steps over disabled options and wraps only when asked (F07)', () => {
    const dis = (i: number): boolean => i === 1;
    expect(multiSelectStep(0, 4, 1, dis)).toBe(2);
    expect(multiSelectStep(3, 4, 1, none)).toBe(-1);
    expect(multiSelectStep(3, 4, 1, none, true)).toBe(0);
    expect(multiSelectStep(0, 4, -1, none, true)).toBe(3);
    expect(multiSelectStep(-1, 4, -1, none)).toBe(3);
    expect(multiSelectStep(0, 0, 1, none)).toBe(-1);
  });
  it('finds the first and last enabled option', () => {
    expect(multiSelectEdge(5, 'first', (i) => i < 2)).toBe(2);
    expect(multiSelectEdge(5, 'last', (i) => i > 3)).toBe(3);
    expect(multiSelectEdge(2, 'first', () => true)).toBe(-1);
  });
  it('pages by a fixed size or by the visible rows (F04)', () => {
    expect(multiSelectPageStep(10, 7)).toBe(10);
    expect(multiSelectPageStep(0, 8)).toBe(7);
    expect(multiSelectPageStep(0, 1)).toBe(1);
    expect(multiSelectPageTarget(0, 100, 10, 1, none)).toBe(10);
    expect(multiSelectPageTarget(95, 100, 10, 1, none)).toBe(99);
    expect(multiSelectPageTarget(3, 100, 10, -1, none)).toBe(0);
    expect(multiSelectPageTarget(-1, 100, 10, 1, none)).toBe(9);
    expect(multiSelectPageTarget(0, 100, 10, 1, (i) => i === 10)).toBe(9);
  });
  it('layers Escape (F08)', () => {
    const base = { open: false, query: '', selected: 2, clearsSelection: true };
    expect(multiSelectEscapeStage({ ...base, open: true, query: 'a' })).toBe(
      'close',
    );
    expect(multiSelectEscapeStage({ ...base, query: 'a' })).toBe(
      'clear-filter',
    );
    expect(multiSelectEscapeStage(base)).toBe('clear-selection');
    expect(multiSelectEscapeStage({ ...base, clearsSelection: false })).toBe(
      'none',
    );
  });
});

describe('ms-keys tags', () => {
  it('moves between tags and mirrors in RTL (F10, F22)', () => {
    expect(multiSelectTagMove('ArrowLeft', -1, 3)).toEqual({
      to: 'tag',
      index: 2,
    });
    expect(multiSelectTagMove('ArrowRight', -1, 3)).toEqual({ to: 'stay' });
    expect(multiSelectTagMove('ArrowLeft', 0, 3)).toEqual({
      to: 'tag',
      index: 0,
    });
    expect(multiSelectTagMove('ArrowRight', 2, 3)).toEqual({ to: 'input' });
    expect(multiSelectTagMove('ArrowRight', -1, 3, true)).toEqual({
      to: 'tag',
      index: 2,
    });
    expect(multiSelectTagMove('ArrowLeft', 2, 3, true)).toEqual({
      to: 'input',
    });
  });
  it('places focus after a removal (F11)', () => {
    expect(multiSelectFocusAfterRemoval(1, 2)).toEqual({ to: 'tag', index: 1 });
    expect(multiSelectFocusAfterRemoval(2, 2)).toEqual({ to: 'tag', index: 1 });
    expect(multiSelectFocusAfterRemoval(0, 0)).toEqual({ to: 'input' });
  });
});

describe('ms-keys chords and bindings', () => {
  it('canonicalises chords and maps Mod by platform (F18)', () => {
    expect(multiSelectCanonicalChord('shift+ctrl+a')).toBe('Mod+Shift+A');
    expect(multiSelectCanonicalChord('Shift+?')).toBe('?');
    expect(multiSelectEventChord({ key: 'a', ctrlKey: true })).toBe('Mod+A');
    expect(multiSelectEventChord({ key: 'a', metaKey: true })).toBe('A');
    expect(multiSelectEventChord({ key: 'a', metaKey: true }, true)).toBe(
      'Mod+A',
    );
    expect(multiSelectEventChord({ key: ' ' })).toBe('Space');
    expect(multiSelectDisplayChord('Mod+A', true)).toBe('Cmd+A');
    expect(multiSelectDisplayChord('Mod+A')).toBe('Ctrl+A');
  });
  it('resolves default and custom actions (F27)', () => {
    expect(multiSelectResolveKey({ key: 'PageDown' })).toBe('pageDown');
    expect(multiSelectResolveKey({ key: 'ArrowDown', altKey: true })).toBe(
      'open',
    );
    expect(multiSelectResolveKey({ key: 'ArrowDown', shiftKey: true })).toBe(
      'rangeNext',
    );
    expect(multiSelectResolveKey({ key: 'x' })).toBeUndefined();
    const custom = { selectAll: ['Mod+Shift+A'], next: null };
    expect(
      multiSelectResolveKey(
        { key: 'A', ctrlKey: true, shiftKey: true },
        custom,
      ),
    ).toBe('selectAll');
    expect(multiSelectResolveKey({ key: 'a', ctrlKey: true }, custom)).toBe(
      undefined,
    );
    expect(multiSelectResolveKey({ key: 'ArrowDown' }, custom)).toBeUndefined();
  });
  it('reports conflicts (F27)', () => {
    expect(multiSelectBindingConflicts()).toEqual([]);
    expect(multiSelectBindingConflicts({ last: ['Home'] })).toEqual([
      { chord: 'Home', actions: ['first', 'last'] },
    ]);
  });
  it('lists only active shortcuts with platform modifiers (F28)', () => {
    const rows = multiSelectHelpRows(
      { undo: null, selectAll: ['Mod+B'] },
      true,
    );
    expect(rows.find((r) => r.action === 'undo')).toBeUndefined();
    expect(rows.find((r) => r.action === 'selectAll')?.keys).toEqual(['Cmd+B']);
  });
});

describe('ms-keys messages', () => {
  it('formats and overrides templates (F25)', () => {
    expect(multiSelectKeyMessage('selected', { label: 'Brazil' })).toBe(
      'Brazil selected',
    );
    expect(
      multiSelectKeyMessage('range', { n: 3 }, { range: 'Quedan {n}' }),
    ).toBe('Quedan 3');
  });
});
