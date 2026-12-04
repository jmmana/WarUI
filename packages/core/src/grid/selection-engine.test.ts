import { expect, it, vi } from 'vitest';
import { createSelectionEngine } from './selection-engine.js';

it('keys selection by row id and reports one change per batch', () => {
  const engine = createSelectionEngine();
  const listener = vi.fn();
  engine.on(listener);
  engine.batch(() => {
    engine.selectRows(['a', 'b']);
    engine.deselectRows(['a']);
    engine.selectRows(['c']);
  });
  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith({
    added: ['b', 'c'],
    removed: [],
    allMatching: false,
  });
  expect(engine.getSelection()).toEqual({
    mode: 'multi',
    inclusive: true,
    ids: ['b', 'c'],
  });
});

it('stores select-all as an exclusion list independent of row count', () => {
  const engine = createSelectionEngine();
  engine.selectAll();
  engine.deselectRows(['7']);
  const state = engine.getSelection();
  expect(state).toEqual({ mode: 'multi', inclusive: false, except: ['7'] });
  expect(engine.getCount(1_000_000)).toBe(999_999);
  expect(engine.isSelected('7')).toBe(false);
  expect(engine.isSelected('999999')).toBe(true);
  expect(JSON.stringify(state).length).toBeLessThan(100);
});

it('survives sort; a filter ends select-all but keeps explicit ids', () => {
  const engine = createSelectionEngine();
  engine.selectRows(['a']);
  engine.notifyQueryChange('sort');
  engine.notifyQueryChange('filter');
  expect(engine.isSelected('a')).toBe(true);
  engine.selectAll();
  engine.notifyQueryChange('sort');
  expect(engine.getSelection().inclusive).toBe(false);
  engine.notifyQueryChange('filter');
  expect(engine.getSelection()).toEqual({
    mode: 'multi',
    inclusive: true,
    ids: [],
  });
});

it('single mode keeps the last id of a multi-select call', () => {
  const engine = createSelectionEngine({ mode: 'single' });
  engine.selectRows(['a', 'b']);
  expect(engine.getSelection()).toMatchObject({ ids: ['b'] });
  engine.selectRows(['c']);
  expect(engine.getSelection()).toMatchObject({ ids: ['c'] });
  engine.selectAll();
  expect(engine.getSelection().inclusive).toBe(true);
});

it('prunes removed rows and skips group rows in a range', () => {
  const engine = createSelectionEngine({
    mode: 'range',
    isSelectable: (id) => !id.startsWith('group:'),
  });
  engine.selectRange(['a', 'group:1', 'b', 'c'], 'a', 'c');
  expect(engine.getSelection()).toMatchObject({ ids: ['a', 'b', 'c'] });
  const listener = vi.fn();
  engine.on(listener);
  engine.pruneRows(new Set(['a', 'c']));
  expect(listener).toHaveBeenCalledWith({
    added: [],
    removed: ['b'],
    allMatching: false,
  });
});

it('unsubscribes listeners and ignores unknown range ids', () => {
  const engine = createSelectionEngine();
  const listener = vi.fn();
  const off = engine.on(listener);
  off();
  engine.selectRange(['a'], 'a', 'zzz');
  engine.selectRows(['a']);
  expect(listener).not.toHaveBeenCalled();
});
