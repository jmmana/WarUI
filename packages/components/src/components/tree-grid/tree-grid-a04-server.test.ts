import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
} from './tree-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('TREE-A04-F19 delegates sort and filter to the server', async () => {
  const log: Array<Record<string, unknown>> = [];
  let delay = 0;
  const tree: Record<string, unknown[]> = {
    '': [
      { id: 'r2', name: 'Two', hasKids: true },
      { id: 'r1', name: 'One', hasKids: true },
    ],
    r1: [{ id: 'c1', name: 'Child' }],
    r2: [{ id: 'c2', name: 'Child 2' }],
  };
  const dataSource = {
    async getChildren(req: Record<string, unknown>) {
      log.push(req);
      const wait = delay;
      await treeDelay(wait);
      const rows = tree[String((req['parentId'] as string | null) ?? '')] ?? [];
      const filter = req['quickSearch'] as string;
      const keep = (r: unknown) =>
        req['parentId'] === null
          ? filter !== 'Child' || (r as { id: string }).id === 'r1'
          : String((r as { name: string }).name).includes(filter);
      return {
        rows: filter ? rows.filter(keep) : rows,
        matchCount: filter === 'Child' ? 2 : rows.length,
        ancestorPaths: filter === 'Child' ? [['r1']] : undefined,
      };
    },
  };
  const el = await make(
    {
      operationsMode: 'server',
      dataSource,
      hasChildrenField: 'hasKids',
      columns: [{ field: 'name' }],
      sortable: true,
    },
    undefined,
  );
  // Every wait below is for what is checked next, never for a length of time.
  await vi.waitFor(() => expect(treeKeys(el)).toEqual(['r2', 'r1']));
  expect(log[0]).toMatchObject({
    parentId: null,
    filterMode: 'ancestors',
    quickSearch: '',
    sortModel: [],
  });
  expect(log[0]!['range']).toEqual({ start: 0, end: 1000 });
  // No client-side sort in server mode.
  const loaded = record(el, 'war-query-loaded');
  el.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await vi.waitFor(() => expect(loaded).toHaveLength(1));
  await el.updateComplete;
  expect(log.at(-1)!['sortModel']).toEqual([{ colId: 'name', sort: 'asc' }]);
  expect(treeKeys(el)).toEqual(['r2', 'r1']);
  // Expanded branches are re-queried when the criteria change.
  await el.expandRow('r1');
  await vi.waitFor(() => expect(treeKeys(el)).toContain('c1'));
  const before = log.length;
  el.setSortModel([{ colId: 'name', sort: 'desc' }]);
  await vi.waitFor(() => expect(loaded).toHaveLength(2));
  expect(log.slice(before).some((r) => r['parentId'] === 'r1')).toBe(true);
  // Stale responses are dropped.
  const stale = record(el, 'war-stale-response-discarded');
  delay = 60;
  el.quickSearch = 'x';
  // The slow request is on its way before the newer one is made.
  await vi.waitFor(() => expect(log.at(-1)!['quickSearch']).toBe('x'));
  delay = 0;
  el.quickSearch = 'Child';
  // Both have answered: the newer one was applied, then the older one dropped.
  await vi.waitFor(() => {
    expect(loaded).toHaveLength(3);
    expect(stale).toHaveLength(1);
  });
  await el.updateComplete;
  expect(treeKeys(el)).not.toContain('r2');
  // Server ancestorPaths expand without client traversal.
  expect(el.model.expanded.has('r1')).toBe(true);
  expect(el.getMatchCount().matches).toBe(2);
  // Errors keep the previous data and can be retried.
  const errors = record(el, 'war-query-error');
  dataSource.getChildren = () => Promise.reject(new Error('down'));
  el.quickSearch = 'q';
  await vi.waitFor(() => expect(errors).toHaveLength(1));
  expect(treeKeys(el).length).toBeGreaterThan(0);
});
