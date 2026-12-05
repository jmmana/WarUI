import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  bindReactiveRows,
  observeRows,
  type BindingChange,
  type ReactiveCommit,
} from './reactive-rows.js';

interface Task {
  id: string;
  title: string;
  status: string;
  meta?: { owner: string };
}
const tasks = (): Task[] => [
  { id: 't1', title: 'A', status: 'todo', meta: { owner: 'x' } },
  { id: 't2', title: 'B', status: 'todo' },
  { id: 't3', title: 'C', status: 'todo' },
];
const make = () => {
  const grid = createGrid<Task>({
    batching: 'sync',
    development: false,
    rows: [],
    columns: [{ id: 'title', field: 'title' }],
    getRowId: (r) => r.id,
  });
  const changes: BindingChange[] = [];
  const summaries: string[] = [];
  const binding = bindReactiveRows(grid, {
    rows: tasks(),
    getRowId: (r) => r.id,
    commitMode: 'manual',
    onBindingChange: (c) => changes.push(c),
    onSummary: (s) => summaries.push(s),
  });
  const ids = () => grid.getState().rows.map((r) => r.id);
  return { grid, binding, changes, summaries, ids };
};
const commits = (c: BindingChange[]) =>
  c.flatMap((x) => (x.type === 'commit' ? [x] : []));

describe('reactive local array binding', () => {
  it('binds the initial rows', () => {
    const s = make();
    expect(s.ids()).toEqual(['t1', 't2', 't3']);
    expect(s.changes[0]).toEqual({ type: 'attached' });
  });

  it('push and splice insert or remove the expected keyed rows', () => {
    const s = make();
    const rows = s.binding.reactiveRows;
    rows.push({ id: 't4', title: 'D', status: 'todo' });
    s.binding.flush();
    expect(s.ids()).toEqual(['t1', 't2', 't3', 't4']);
    rows.splice(1, 1);
    s.binding.flush();
    expect(s.ids()).toEqual(['t1', 't3', 't4']);
    rows.splice(1, 0, { id: 'mid', title: 'M', status: 'todo' });
    s.binding.flush();
    expect(s.ids()).toEqual(['t1', 'mid', 't3', 't4']);
    const last = commits(s.changes).at(-1)!.commit;
    expect(last.added).toEqual(['mid']);
    expect(last.reordered).toBe(false);
    expect(s.summaries.at(-1)).toBe('1 added');
  });

  it('pop, shift, unshift, sort and reverse keep the grid order in step', () => {
    const s = make();
    const rows = s.binding.reactiveRows;
    rows.pop();
    rows.unshift({ id: 'u', title: 'U', status: 'todo' });
    rows.reverse();
    s.binding.flush();
    expect(s.ids()).toEqual(['t2', 't1', 'u']);
    rows.sort((a, b) => a.id.localeCompare(b.id));
    s.binding.flush();
    expect(s.ids()).toEqual(['t1', 't2', 'u']);
    rows.shift();
    s.binding.flush();
    expect(s.ids()).toEqual(['t2', 'u']);
  });

  it('assigning two fields in one batch publishes one committed update', () => {
    const s = make();
    const before = commits(s.changes).length;
    const rows = s.binding.reactiveRows;
    s.binding.batch(() => {
      rows[0]!.title = 'Renamed';
      rows[0]!.status = 'done';
    });
    expect(commits(s.changes).length).toBe(before + 1);
    expect(commits(s.changes).at(-1)!.commit.updated).toEqual(['t1']);
    expect(s.grid.getRowNode('t1')!.data.status).toBe('done');
    expect(s.summaries.at(-1)).toBe('1 updated');
  });

  it('commits once per task in the default microtask mode', async () => {
    const onCommit = vi.fn<(c: ReactiveCommit) => void>();
    const o = observeRows(tasks(), { getRowId: (r) => r.id, onCommit });
    o.reactiveRows[0]!.title = 'x';
    o.reactiveRows[0]!.status = 'y';
    o.reactiveRows[1]!.title = 'z';
    expect(onCommit).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect([...onCommit.mock.calls[0]![0].updated].sort()).toEqual([
      't1',
      't2',
    ]);
  });

  it('does not publish when a value is assigned unchanged', () => {
    const s = make();
    const before = commits(s.changes).length;
    s.binding.reactiveRows[0]!.title = 'A';
    s.binding.flush();
    expect(commits(s.changes).length).toBe(before);
  });

  it('tracks nested proxies and attributes the change to the owner row', () => {
    const s = make();
    s.binding.reactiveRows[0]!.meta!.owner = 'y';
    const c = s.binding.flush()!;
    expect(c.updated).toEqual(['t1']);
    expect(s.grid.getRowNode('t1')!.data.meta!.owner).toBe('y');
  });

  it('writes through raw references are not tracked until markDirty or resync', () => {
    const o = observeRows(tasks(), {
      getRowId: (r) => r.id,
      commitMode: 'manual',
    });
    (o.raw[0] as Task).title = 'raw';
    expect(o.flush()).toBeUndefined();
    o.markDirty('t1');
    expect(o.flush()!.updated).toEqual(['t1']);
    (o.raw as Task[]).push({ id: 't9', title: 'n', status: 's' });
    expect(o.resync()!.added).toEqual(['t9']);
  });

  it('an identity mutation becomes a remove plus an add', () => {
    const s = make();
    s.binding.reactiveRows[0]!.id = 'renamed';
    const c = s.binding.flush()!;
    expect(c.removed).toEqual(['t1']);
    expect(c.added).toEqual(['renamed']);
    expect(s.ids()).toEqual(['renamed', 't2', 't3']);
  });

  it('stores raw rows, not proxies, when a proxy is assigned back', () => {
    const o = observeRows(tasks(), {
      getRowId: (r) => r.id,
      commitMode: 'manual',
    });
    const proxy = o.reactiveRows[0]!;
    o.reactiveRows[2] = proxy;
    expect(o.raw[2]).toBe(o.raw[0]);
  });

  it('replaced and disposed bindings detach their old observers', () => {
    const s = make();
    const old = s.binding.reactiveRows;
    s.binding.replaceRows([{ id: 'n1', title: 'N', status: 'todo' }]);
    expect(s.ids()).toEqual(['n1']);
    const before = commits(s.changes).length;
    old.push({ id: 'ghost', title: 'G', status: 'todo' });
    old[0]!.title = 'changed';
    expect(s.binding.flush()).toBeUndefined();
    expect(commits(s.changes).length).toBe(before);
    expect(s.ids()).toEqual(['n1']);
    expect(s.changes.some((c) => c.type === 'replaced')).toBe(true);
    const live = s.binding.reactiveRows;
    s.binding.dispose();
    live.push({ id: 'late', title: 'L', status: 'todo' });
    expect(s.binding.flush()).toBeUndefined();
    expect(s.ids()).toEqual(['n1']);
    expect(s.changes.at(-1)).toEqual({ type: 'disposed' });
    expect(() => s.binding.replaceRows([])).toThrow();
  });

  it('keeps focus and selection by row id across commits', () => {
    const s = make();
    s.grid.selectRows(['t3']);
    s.grid.setFocusedCell({ rowId: 't3', columnId: 'title' });
    s.binding.reactiveRows.unshift({ id: 'top', title: 'T', status: 'todo' });
    s.binding.flush();
    expect(s.grid.getFocusedCell()).toEqual({ rowId: 't3', columnId: 'title' });
    expect(s.grid.getSelection()).toMatchObject({ ids: ['t3'] });
  });

  it('validates arguments', () => {
    expect(() => observeRows({} as never, { getRowId: () => 1 })).toThrow();
    expect(() => observeRows([], {} as never)).toThrow();
  });
});
