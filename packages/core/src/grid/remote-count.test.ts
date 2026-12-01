import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  ariaRowCount,
  rowIndexAtScroll,
  virtualHeight,
  type TotalCountChanged,
  type WindowRequest,
  type WindowResult,
} from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i }));
const make = (
  fetchWindow: (
    request: WindowRequest,
  ) => WindowResult<Row> | Promise<WindowResult<Row>>,
) =>
  createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: { fetchWindow },
    development: true,
    onWarning: () => undefined,
  });

it('reports exact counts and emits totalCountChanged with previous and next', async () => {
  let total = 100;
  const api = make((r) => ({
    rows: rowsFor(r.startIndex, Math.min(r.endIndex, total)),
    totalCount: total,
    countKind: 'exact',
  }));
  const changes: TotalCountChanged[] = [];
  api.on('totalCountChanged', (event) => changes.push(event));
  expect(api.getTotalCount()).toBeUndefined();
  expect(api.getCountKind()).toBe('unknown');
  api.requestWindow(0, 10);
  await settle();
  total = 150;
  api.requestWindow(10, 20);
  await settle();
  expect(changes).toEqual([
    { previous: undefined, next: 100, kind: 'exact' },
    { previous: 100, next: 150, kind: 'exact' },
  ]);
  expect(api.getCountKind()).toBe('exact');
});

it('lets the most recent request win when responses conflict', async () => {
  const finish: ((value: WindowResult<Row>) => void)[] = [];
  const api = make(
    () => new Promise<WindowResult<Row>>((resolve) => finish.push(resolve)),
  );
  api.requestWindow(0, 5);
  api.requestWindow(10, 15);
  finish[1]?.({ rows: rowsFor(10, 15), totalCount: 200 });
  await settle();
  finish[0]?.({ rows: rowsFor(0, 5), totalCount: 50 });
  await settle();
  expect(api.getTotalCount()).toBe(200);
});

it('treats estimates as provisional and discovers the real end', async () => {
  const api = make((r) => ({
    rows: rowsFor(r.startIndex, Math.min(r.endIndex, 95)),
    totalCount: 100,
    countKind: 'estimate',
  }));
  api.requestWindow(0, 10);
  await settle();
  expect(api.getTotalCount()).toBe(100);
  expect(api.getCountKind()).toBe('estimate');
  api.requestWindow(90, 110);
  await settle();
  expect(api.getTotalCount()).toBe(95);
  expect(api.getCountKind()).toBe('exact');
  expect(api.getRemoteRow(99)).toBeUndefined();
});

it('grows an estimate when rows arrive beyond it', async () => {
  const api = make((r) => ({
    rows: rowsFor(r.startIndex, r.endIndex),
    totalCount: 10,
    countKind: 'estimate',
  }));
  api.requestWindow(0, 10);
  await settle();
  api.requestWindow(5, 20);
  await settle();
  expect(api.getTotalCount()).toBe(20);
  expect(api.getRemoteRow(15)).toEqual({ id: 15 });
});

it('ignores totalCount for unknown counts and prunes rows when the count shrinks', async () => {
  const unknown = make((r) => ({
    rows: rowsFor(r.startIndex, r.endIndex),
    totalCount: 5,
    countKind: 'unknown',
  }));
  unknown.requestWindow(0, 10);
  await settle();
  expect(unknown.getTotalCount()).toBeUndefined();
  let total = 100;
  const shrink = make((r) => ({
    rows: rowsFor(r.startIndex, Math.min(r.endIndex, total)),
    totalCount: total,
  }));
  const listener = vi.fn();
  shrink.on('totalCountChanged', listener);
  shrink.requestWindow(0, 100);
  await settle();
  total = 0;
  shrink.requestWindow(0, 1);
  shrink.resetRemote();
  expect(shrink.getTotalCount()).toBeUndefined();
  expect(listener).toHaveBeenCalledOnce();
  const second = make((r) => ({
    rows: rowsFor(r.startIndex, Math.min(r.endIndex, total)),
    totalCount: total,
  }));
  total = 50;
  second.requestWindow(0, 30);
  await settle();
  expect(second.getRemoteRow(25)).toEqual({ id: 25 });
  total = 20;
  second.requestWindow(30, 50);
  await settle();
  expect(second.getTotalCount()).toBe(20);
  expect(second.getRemoteRow(25)).toBeUndefined();
  expect(second.getRemoteRow(10)).toEqual({ id: 10 });
});

it('scales virtual height and maps scroll to rows for huge counts', () => {
  expect(virtualHeight(100, 20, 16_000_000)).toEqual({
    height: 2000,
    scale: 1,
  });
  const huge = virtualHeight(20_000_000, 20, 16_000_000);
  expect(huge.height).toBe(16_000_000);
  expect(huge.scale).toBe(25);
  expect(virtualHeight(20_000_000, 20, 16_000_000, 'clamp').scale).toBe(1);
  const view = 400;
  const max = huge.height - view;
  expect(rowIndexAtScroll(max, view, 20_000_000, 20, 16_000_000)).toBe(
    19_999_999 - 19,
  );
  expect(rowIndexAtScroll(0, view, 20_000_000, 20, 16_000_000)).toBe(0);
  expect(
    rowIndexAtScroll(max / 2, view, 20_000_000, 20, 16_000_000),
  ).toBeGreaterThan(9_900_000);
  expect(rowIndexAtScroll(5, view, 0, 20, 100)).toBe(0);
  expect(() => virtualHeight(1, 0, 10)).toThrow(RangeError);
});

it('computes aria-rowcount and validates the strategy option', () => {
  expect(ariaRowCount(10, 'exact')).toBe(11);
  expect(ariaRowCount(10, 'exact', 2)).toBe(12);
  expect(ariaRowCount(10, 'estimate')).toBe(-1);
  expect(ariaRowCount(undefined, 'unknown')).toBe(-1);
  expect(() =>
    createGrid<Row>({
      rows: [],
      columns,
      maxVirtualHeightStrategy: 'bogus' as unknown as 'scale',
    }),
  ).toThrow(GridConfigError);
  const api = make(() => ({ rows: [], totalCount: 0 }));
  expect(api.getVirtualHeight(20).height).toBe(0);
});
