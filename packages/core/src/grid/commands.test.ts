import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createGridCommands } from './commands.js';

type Row = { id: number; name: string; price: number; kind: string };
const rows: Row[] = [
  { id: 1, name: 'Pencil', price: 3, kind: 'x' },
  { id: 2, name: 'Pen', price: 5, kind: 'y' },
  { id: 3, name: 'Notebook', price: 9, kind: 'x' },
  { id: 4, name: 'Marker', price: 2, kind: 'y' },
];
const make = (extra = {}) => {
  const api = createGrid<Row>({
    rows,
    columns: [
      { id: 'name', field: 'name' },
      { id: 'price', field: 'price' },
      { id: 'kind', field: 'kind' },
    ],
    getRowId: (r) => r.id,
  });
  return { api, cmd: createGridCommands(api, extra) };
};

it('sorts and returns an ok result', () => {
  const onCommandExecuted = vi.fn();
  const { api, cmd } = make({ onCommandExecuted });
  const r = cmd.execute({
    op: 'sort',
    column: 'price',
    direction: 'desc',
    id: 'c1',
  });
  expect(r).toMatchObject({
    status: 'ok',
    op: 'sort',
    id: 'c1',
    dryRun: false,
    affected: { rows: 4 },
  });
  expect(r.durationMs).toBeGreaterThanOrEqual(0);
  expect(api.getVisibleRows()[0]?.id).toBe(3);
  expect(onCommandExecuted).toHaveBeenCalledOnce();
});

it('filters, groups, hides columns and selects rows', () => {
  const { api, cmd } = make();
  expect(
    cmd.execute({ op: 'filter', column: 'name', text: 'pen' }).affected,
  ).toEqual({ rows: 2 });
  expect(api.getRowCount()).toBe(2);
  cmd.execute({ op: 'filter', column: 'name', text: '' });
  expect(api.getRowCount()).toBe(4);
  expect(cmd.execute({ op: 'group', columns: ['kind'] }).affected).toEqual({
    groups: 2,
  });
  expect(api.getGroupBy()).toEqual(['kind']);
  expect(cmd.execute({ op: 'hideColumn', column: 'kind' }).affected).toEqual({
    visibleColumns: 2,
  });
  expect(cmd.getHiddenColumns()).toEqual(['kind']);
  const sel = cmd.execute({ op: 'selectRows', ids: ['1', '2', '99', '1'] });
  expect(sel.affected).toEqual({ rows: 2, missing: 1 });
  expect(api.getState().selection.rowIds).toEqual(['1', '2']);
});

it('dry run predicts the same counts and changes nothing', () => {
  const commands = [
    { op: 'sort', column: 'price' },
    { op: 'filter', column: 'name', text: 'pen' },
    { op: 'group', columns: ['kind'] },
    { op: 'hideColumn', column: 'price' },
    { op: 'selectRows', ids: ['1', '7'] },
  ];
  for (const command of commands) {
    const { api, cmd } = make();
    const before = api.getState();
    const onCommandExecuted = vi.fn();
    const dry = createGridCommands(api, { onCommandExecuted }).execute(
      command,
      { dryRun: true },
    );
    expect(api.getState()).toBe(before);
    expect(dry.dryRun).toBe(true);
    expect(onCommandExecuted).not.toHaveBeenCalled();
    expect(cmd.execute(command).affected).toEqual(dry.affected);
  }
});

it('rejects unknown ops, columns and bad arguments without changes', () => {
  const onCommandFailed = vi.fn();
  const { api, cmd } = make({ onCommandFailed });
  const before = api.getState();
  for (const bad of [
    { op: 'explode' },
    { op: 'sort', column: 'nope' },
    { op: 'sort', column: 'price', direction: 'up' },
    { op: 'filter', column: 'name' },
    { op: 'group', columns: ['nope'] },
    { op: 'hideColumn', column: 'nope' },
    { op: 'selectRows', ids: [1] },
    null as never,
  ]) {
    const r = cmd.execute(bad);
    expect(r.status).toBe('rejected');
    expect(r.message).toBeTruthy();
  }
  expect(onCommandFailed).toHaveBeenCalledTimes(8);
  expect(api.getState()).toBe(before);
});

it('canExecute never mutates state', () => {
  const { api, cmd } = make();
  const before = api.getState();
  expect(cmd.canExecute({ op: 'sort', column: 'price' })).toEqual({ ok: true });
  expect(cmd.canExecute({ op: 'zzz' }).ok).toBe(false);
  expect(api.getState()).toBe(before);
  expect(cmd.getHiddenColumns()).toEqual([]);
});

it('rejects while data is loading and reports failures after disposal', () => {
  const { api, cmd } = make();
  vi.spyOn(api, 'getDataState').mockReturnValue({
    loading: true,
    error: undefined,
    hasMore: false,
    totalCount: undefined,
  });
  expect(cmd.execute({ op: 'sort', column: 'price' }).status).toBe('rejected');
  const other = make();
  other.api.dispose();
  expect(other.cmd.execute({ op: 'sort', column: 'price' }).status).toBe(
    'failed',
  );
});

it('applies consecutive calls in order and handles large id lists', () => {
  const { api, cmd } = make();
  cmd.execute({ op: 'sort', column: 'price', direction: 'asc' });
  cmd.execute({ op: 'sort', column: 'price', direction: 'desc' });
  expect(api.getVisibleRows()[0]?.id).toBe(3);
  const ids = Array.from({ length: 50000 }, (_, i) => String(i));
  const r = cmd.execute({ op: 'selectRows', ids });
  expect(r.affected).toEqual({ rows: 4, missing: 49996 });
});
