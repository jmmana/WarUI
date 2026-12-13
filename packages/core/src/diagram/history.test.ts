import { expect, test, vi } from 'vitest';
import {
  DiagramHistory,
  DiagramHistoryGroup,
  type DiagramHistoryCommand,
} from './history.js';
import {
  DIAGRAM_DEFAULT_KEYMAP,
  DiagramKeymap,
  diagramKeyString,
} from './keymap.js';

const counter = () => {
  const s = { v: 0 };
  const add = (
    n: number,
    extra: Partial<DiagramHistoryCommand> = {},
  ): DiagramHistoryCommand => ({
    label: `add ${n}`,
    execute: () => void (s.v += n),
    undo: () => void (s.v -= n),
    ...extra,
  });
  return { s, add };
};
test('undo, redo, depth, limit, redo discard', () => {
  const { s, add } = counter();
  const h = new DiagramHistory({ limit: 2 });
  h.execute(add(1));
  h.execute(add(2));
  h.execute(add(4));
  expect(h.depth).toEqual({ undo: 2, redo: 0 });
  h.undo();
  expect(s.v).toBe(3);
  expect(h.canRedo).toBe(true);
  h.redo();
  expect(s.v).toBe(7);
  h.undo();
  h.execute(add(8));
  expect(h.canRedo).toBe(false);
  expect(() => new DiagramHistory({ limit: 0 })).toThrow(RangeError);
});
test('transactions nest and roll back', () => {
  const { s, add } = counter();
  const h = new DiagramHistory();
  h.transaction('outer', () => {
    h.execute(add(1));
    h.transaction('inner', () => h.execute(add(2)));
  });
  expect(h.list.map((e) => e.label)).toEqual(['outer']);
  h.undo();
  expect(s.v).toBe(0);
  expect(() =>
    h.transaction('bad', () => {
      h.execute(add(5));
      throw new Error('x');
    }),
  ).toThrow();
  expect(s.v).toBe(0);
  expect(h.depth.undo).toBe(0);
});
test('merge, saved point, silent, jump', () => {
  const { s, add } = counter();
  let t = 0;
  const h = new DiagramHistory({ now: () => t, mergeWindowMs: 100 });
  h.execute(add(1, { mergeKey: 'drag' }));
  t = 50;
  h.execute(add(1, { mergeKey: 'drag' }));
  t = 500;
  h.execute(add(1, { mergeKey: 'drag' }));
  expect(h.depth.undo).toBe(2);
  h.undo();
  expect(s.v).toBe(2);
  h.redo();
  h.markSaved();
  expect(h.dirty).toBe(false);
  h.undo();
  expect(h.dirty).toBe(true);
  h.redo();
  expect(h.dirty).toBe(false);
  h.withoutHistory(() => h.execute(add(10)));
  expect(h.depth.undo).toBe(2);
  h.jumpTo(0);
  expect(s.v).toBe(10);
  h.jumpTo(2);
  expect(s.v).toBe(13);
});
test('events can cancel; errors compensate; view restore; announce', () => {
  const { s, add } = counter();
  const onSelection = vi.fn(),
    onReveal = vi.fn(),
    announce = vi.fn(),
    onError = vi.fn();
  const h = new DiagramHistory({
    onEvent: (e) =>
      e.kind === 'before' && e.command.label === 'add 9' ? false : undefined,
    onSelection,
    onReveal,
    announce,
    onError,
  });
  expect(h.execute(add(9))).toBe(false);
  expect(s.v).toBe(0);
  h.execute(
    add(1, { selection: ['a'], bounds: { x: 0, y: 0, width: 1, height: 1 } }),
  );
  expect(onSelection).toHaveBeenCalledWith(['a']);
  expect(onReveal).toHaveBeenCalled();
  h.undo();
  expect(announce).toHaveBeenCalledWith('Undid add 1');
  const bad = {
    label: 'bad',
    execute: () => {
      throw new Error('boom');
    },
    undo: vi.fn(),
  };
  expect(h.execute(bad)).toBe(false);
  expect(bad.undo).toHaveBeenCalled();
  expect(onError).toHaveBeenCalled();
});
test('serialize, per-user undo, memory budget, groups', () => {
  const { s } = counter();
  const registry = {
    inc: (p: unknown) => ({
      execute: () => void (s.v += p as number),
      undo: () => void (s.v -= p as number),
    }),
  };
  const h = new DiagramHistory();
  h.execute({
    type: 'inc',
    label: 'inc',
    payload: 2,
    user: 'u1',
    ...registry.inc(2),
  });
  h.execute({
    type: 'inc',
    label: 'inc',
    payload: 3,
    user: 'u2',
    ...registry.inc(3),
  });
  const r = DiagramHistory.restore(h.serialize(), registry);
  expect(r.depth.undo).toBe(2);
  r.undo();
  expect(s.v).toBe(2);
  expect(DiagramHistory.restore('{', registry).depth.undo).toBe(0);
  expect(h.undoUser('u1')).toBe(true);
  expect(s.v).toBe(0);
  expect(h.depth.undo).toBe(1);
  const b = new DiagramHistory({ memoryBudget: 10 });
  for (let i = 0; i < 5; i++) b.execute({ execute() {}, undo() {}, cost: 4 });
  expect(b.memory).toBeLessThanOrEqual(10);
  const g = new DiagramHistoryGroup();
  const parent = g.get('main');
  const { add } = counter();
  g.get('modal').execute(add(1));
  g.get('modal').execute(add(1));
  expect(g.collapse('modal', parent, 'Modal edit')).toBe(true);
  expect(parent.list.map((e) => e.label)).toEqual(['Modal edit']);
});
test('keymap: conflicts, contexts, sequences, palette, persistence', () => {
  let t = 0;
  const k = new DiagramKeymap(DIAGRAM_DEFAULT_KEYMAP, 1000, () => t);
  expect(diagramKeyString({ key: 'Z', ctrlKey: true, shiftKey: true })).toBe(
    'Mod+Shift+z',
  );
  expect(k.resolve('Mod+z').command).toBe('undo');
  expect(k.rebind('copy', 'Mod+z')).toEqual({
    ok: false,
    reason: 'conflict:undo',
  });
  expect(k.rebind('copy', 'Mod+t').reason).toBe('reserved');
  expect(k.rebind('copy', 'Mod+z', { steal: true }).ok).toBe(true);
  expect(k.resolve('Mod+z').command).toBe('copy');
  k.bind({ command: 'bold', key: 'b', context: 'label' });
  expect(k.resolve('b', 'canvas').command).toBeNull();
  expect(k.resolve('b', 'label').command).toBe('bold');
  k.bind({ command: 'goLayer', key: 'g l' });
  expect(k.resolve('g').pending).toEqual(['g']);
  expect(k.resolve('l').command).toBe('goLayer');
  k.resolve('g');
  t = 5000;
  expect(k.resolve('l').command).toBeNull();
  const pal = k.palette(
    [
      { id: 'copy', label: 'Copy' },
      { id: 'paste', label: 'Paste', enabled: false },
    ],
    'pa',
  );
  expect(pal).toEqual([
    { id: 'paste', label: 'Paste', enabled: false, key: 'Mod+v' },
  ]);
  const json = k.export();
  expect((JSON.parse(json) as unknown[]).length).toBeLessThan(k.all.length);
  const k2 = new DiagramKeymap();
  const store = new Map<string, string>();
  k.save({ setItem: (a, b) => void store.set(a, b) });
  expect(k2.load({ getItem: (a) => store.get(a) ?? null })).toBeGreaterThan(0);
  expect(k2.resolve('g').pending).toEqual(['g']);
  expect(k2.import('nope')).toBe(0);
});
