/* eslint-disable @typescript-eslint/require-await */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeClickToggle,
  treeDelay,
  treeFlat,
  treeKey,
  treeKeys,
  treeMake as make,
  treeNested,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import { nodeState } from './tree-model.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('TREE-A01-F01 nested children render as descendants and onDataBound fires once', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = document.createElement('war-tree-grid');
  const bound = record(el, 'war-data-bound');
  el.data = treeNested();
  el.defaultExpandDepth = 2;
  document.body.append(el);
  await el.updateComplete;
  expect(bound).toHaveLength(1);
  expect(bound[0]?.detail).toEqual({ count: 7, maxDepth: 3 });
  expect(treeKeys(el)).toEqual(['a', 'a1', 'a1x', 'a2', 'b', 'b1', 'c']);
  expect(treeRow(el, 'a1')?.getAttribute('aria-level')).toBe('2');
  expect(treeRow(el, 'c')?.hasAttribute('aria-expanded')).toBe(false);
  el.defaultExpandDepth = 0;
  el.data = treeNested();
  await el.updateComplete;
  expect(bound).toHaveLength(2);
  // A custom field name, a non-array value and a 10,000 node set.
  const kids = await make({ childrenField: 'items' }, [
    { id: 'x', name: 'X', items: [{ id: 'y', name: 'Y' }] },
    { id: 'z', name: 'Z', items: 'oops' },
  ]);
  expect(kids.getNodeById('y')?.parent?.id).toBe('x');
  expect(kids.isLeafNode('z')).toBe(true);
  expect(warn).toHaveBeenCalled();
  const big = Array.from({ length: 100 }, (_, i) => ({
    id: `r${i}`,
    name: `R${i}`,
    children: Array.from({ length: 10 }, (_, j) => ({
      id: `r${i}-${j}`,
      name: 'c',
      children: Array.from({ length: 9 }, (_, k) => ({
        id: `r${i}-${j}-${k}`,
        name: 'g',
      })),
    })),
  }));
  const grid = await make({ defaultExpandDepth: 1 }, big);
  expect(grid.getRecalcCount()).toBeGreaterThan(0);
  let total = 0;
  grid.forEachNode(() => total++);
  expect(total).toBe(100 + 1000 + 9000);
  expect(treeKeys(grid).length).toBeGreaterThan(0);
  expect(treeKeys(grid).length).toBeLessThan(200);
});

test('TREE-A01-F01 a 150 level chain binds iteratively and a bare row is a leaf', async () => {
  let chain: Record<string, unknown> = { id: 'n149', name: 'leaf' };
  for (let i = 148; i >= 0; i--)
    chain = { id: `n${i}`, name: 'x', children: [chain] };
  const el = await make({}, [chain]);
  expect(el.getNodeById('n149')?.level).toBe(149);
  expect(el.getNodeById('n149')?.path).toHaveLength(149);
  const empty = await make({}, []);
  expect(empty.shadowRoot?.querySelector('.empty')).not.toBeNull();
});

test('TREE-A01-F02 flat parent ids build the tree whatever the order', async () => {
  const shuffled = [...treeFlat()].reverse();
  const el = await make(
    { parentIdField: 'parentId', defaultExpandDepth: -1 },
    shuffled,
  );
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['b', 'a']);
  expect(el.getNodeById('a1x')?.parent?.id).toBe('a1');
  expect(treeKeys(el)).toEqual(['b', 'a', 'a2', 'a1', 'a1x']);
  el.siblingOrder = 'idAscending';
  await el.updateComplete;
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['a', 'b']);
  const zero = await make({ parentIdField: 'parentId', rootParentValue: 0 }, [
    { id: 1, parentId: 0, name: 'one' },
    { id: 2, parentId: 1, name: 'two' },
  ]);
  expect(zero.getRootNodes().map((n) => n.id)).toEqual(['1']);
  const blank = await make({ parentIdField: 'parentId', rootParentValue: '' }, [
    { id: 'p', parentId: '', name: 'p' },
  ]);
  expect(blank.getRootNodes()).toHaveLength(1);
  // 100,000 records in one pass.
  const many = Array.from({ length: 100000 }, (_, i) => ({
    id: i,
    parentId: i === 0 ? null : Math.floor((i - 1) / 4),
    name: 'n',
  }));
  const t = performance.now();
  const big = await make({ parentIdField: 'parentId' }, many);
  expect(performance.now() - t).toBeLessThan(5000);
  expect(big.getNodeById('99999')).toBeDefined();
});

test('TREE-A01-F02 numeric and string ids match unless idNormalization is none', async () => {
  const rows = [
    { id: '1', parentId: null, name: 'p' },
    { id: '2', parentId: 1, name: 'c' },
  ];
  const loose = await make({ parentIdField: 'parentId' }, rows);
  expect(loose.getNodeById('2')?.parent?.id).toBe('1');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const strict = await make(
    { parentIdField: 'parentId', idNormalization: 'none' },
    rows,
  );
  expect(strict.getNodeById('2')?.parent).toBeUndefined();
  void warn;
});

test('TREE-A01-F03 path rows create one filler per prefix and fillers give way to real records', async () => {
  const files = [
    { name: 'Button.tsx', path: 'src/components/Button.tsx' },
    { name: 'Card.tsx', path: 'src/components/Card.tsx' },
    { name: 'index.ts', path: 'src/index.ts' },
  ];
  const el = await make({ dataMode: 'path', defaultExpandDepth: -1 }, files);
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['path:src']);
  const comps = el.getNodeById('path:src/components');
  expect(comps && el.isFillerRow(comps)).toBe(true);
  expect(el.getNodeById('path:src/components/Button.tsx')?.filler).toBe(false);
  expect(el.findNodes((n) => n.filler)).toHaveLength(2);
  const real = [...files, { name: 'components', path: 'src/components' }];
  const second = await make(
    { dataMode: 'path', defaultExpandDepth: -1 },
    files,
  );
  void second.expandRow('path:src/components');
  second.data = real;
  await second.updateComplete;
  expect(second.getNodeById('path:src/components')?.filler).toBe(false);
  expect(second.getNodeById('path:src/components')?.children).toHaveLength(2);
  expect(second.isExpanded('path:src/components')).toBe(true);
  // Array paths keep separators inside a segment.
  const odd = await make(
    { getDataPath: (r: unknown) => (r as { p: string[] }).p },
    [{ p: ['a/b', 'c'] }],
  );
  expect(odd.getRootNodes()[0]?.children).toHaveLength(1);
  // 'a//b' drops the empty segment; an empty path is a root row.
  const gaps = await make({ dataMode: 'path' }, [
    { id: 'x', path: 'a//b' },
    { id: 'e', path: '' },
  ]);
  expect(gaps.getNodeById('path:a')?.children).toHaveLength(1);
  expect(gaps.getRootNodes().map((n) => n.id)).toContain('e');
  const ci = await make({ dataMode: 'path', caseSensitivePaths: false }, [
    { id: '1', path: 'Src/a' },
    { id: '2', path: 'src/b' },
  ]);
  expect(ci.getRootNodes()).toHaveLength(1);
});

test('TREE-A01-F03 removing the last child of a filler removes the filler', async () => {
  const el = await make({ dataMode: 'path' }, [
    { id: 'f', path: 'a/b/f.txt' },
    { id: 'g', path: 'a/g.txt' },
  ]);
  const result = el.applyTransaction({ remove: ['f'] });
  expect(result.removed.map((n) => n.id).sort()).toEqual(['f', 'path:a/b']);
  expect(el.getNodeById('path:a')).toBeDefined();
  el.applyTransaction({ remove: ['g'] });
  expect(el.getRootNodes()).toHaveLength(0);
});

test('TREE-A01-F04 getChildren wins, is called once per row and accepts iterables', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const dirs = [
    {
      id: 'd',
      name: 'dir',
      folders: [{ id: 'd1', name: 'sub', folders: [], files: [] }],
      files: [{ id: 'f1', name: 'file' }],
    },
  ];
  const getChildren = vi.fn((row: unknown) => {
    const r = row as { folders?: unknown[]; files?: unknown[] };
    return [...(r.folders ?? []), ...(r.files ?? [])];
  });
  const el = await make(
    { getChildren, childrenField: 'children', defaultExpandDepth: 1 },
    dirs,
  );
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('both set'));
  expect(treeKeys(el)).toEqual(['d', 'd1', 'f1']);
  for (const row of [dirs[0], dirs[0]!.folders[0]!, dirs[0]!.files[0]!])
    expect(el.getChildrenCallCount(row)).toBe(1);
  const map = new Map([['k', { id: 'm1', name: 'from map' }]]);
  const viaMap = await make(
    {
      getChildren: (r: unknown) =>
        (r as { m?: Map<string, unknown> }).m?.values(),
    },
    [{ id: 'root', name: 'r', m: map }],
  );
  expect(viaMap.getNodeById('m1')?.parent?.id).toBe('root');
  const nothing = await make({ getChildren: () => null }, [
    { id: 'q', name: 'q' },
  ]);
  expect(nothing.isLeafNode('q')).toBe(true);
  const forced = await make(
    { getChildren: () => null, hasChildren: () => true },
    [{ id: 'q', name: 'q' }],
  );
  expect(forced.isLeafNode('q')).toBe(false);
  const endless = function* () {
    for (let i = 0; ; i++) yield { id: `g${i}`, name: 'g' };
  };
  const guarded = await make(
    {
      getChildren: (r: unknown) =>
        (r as { id: string }).id === 'top' ? endless() : null,
      maxChildren: 5,
    },
    [{ id: 'top', name: 't' }],
  );
  expect(guarded.getNodeById('top')?.children).toHaveLength(5);
});

test('TREE-A01-F04 an accessor that throws marks only that row and reports onDataError', async () => {
  const el = document.createElement('war-tree-grid');
  const errors = record(el, 'war-data-error');
  el.data = [
    { id: 'bad', name: 'bad' },
    { id: 'ok', name: 'ok', children: [{ id: 'k', name: 'k' }] },
  ];
  el.getChildren = (row) => {
    if ((row as { id: string }).id === 'bad') throw new Error('boom');
    return (row as { children?: unknown[] }).children;
  };
  document.body.append(el);
  await el.updateComplete;
  expect(errors).toHaveLength(1);
  expect((errors[0]?.detail as { id: string }).id).toBe('bad');
  expect(el.getNodeById('bad')?.loadState).toBe('error');
  expect(el.getNodeById('k')).toBeDefined();
  const promised = await make({ getChildren: () => Promise.resolve([]) }, [
    { id: 'p', name: 'p' },
  ]);
  expect(promised.getNodeById('p')?.loadState).toBe('error');
});

test('TREE-A01-F05 leaf detection follows hasChildren, then structure, then emptyChildrenAsLeaf', async () => {
  const data = [
    { id: 'full', name: 'full', children: [{ id: 'k', name: 'k' }] },
    { id: 'empty', name: 'empty', children: [] },
    { id: 'flag', name: 'flag', hasSubTasks: true },
    { id: 'plain', name: 'plain' },
  ];
  const el = await make({}, data);
  expect(el.emptyChildrenAsLeaf ?? true).toBe(true);
  expect(el.isLeafNode('empty')).toBe(true);
  expect(el.isLeafNode('plain')).toBe(true);
  expect(el.isLeafNode('flag')).toBe(true);
  el.emptyChildrenAsLeaf = false;
  el.data = [...data];
  await el.updateComplete;
  expect(el.isLeafNode('empty')).toBe(false);
  void el.expandRow('empty');
  await el.updateComplete;
  const notice = treeRow(el, 'empty#empty');
  expect(notice).toBeDefined();
  expect(notice?.hasAttribute('aria-setsize')).toBe(false);
  expect(treeRow(el, 'empty')?.getAttribute('aria-expanded')).toBe('true');
  expect(treeRow(el, 'plain')?.hasAttribute('aria-expanded')).toBe(false);
  el.hasChildren = (r) => (r as { hasSubTasks?: boolean }).hasSubTasks;
  await el.updateComplete;
  el.data = [...data];
  await el.updateComplete;
  expect(el.isLeafNode('flag')).toBe(false);
  expect(el.isLeafNode('full')).toBe(false);
  const coerce = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.hasChildren = (r) =>
    (r as { id: string }).id === 'plain' ? 'yes' : undefined;
  el.data = [...data];
  await el.updateComplete;
  expect(el.isLeafNode('plain')).toBe(false);
  expect(coerce).toHaveBeenCalled();
});

test('TREE-A01-F06 row identity: composite ids, duplicates, preserved state and O(1) lookup', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = document.createElement('war-tree-grid');
  const dup = record(el, 'war-duplicate-row-id');
  el.data = [
    { id: 'x', name: 'one' },
    { id: 'x', name: 'two' },
  ];
  document.body.append(el);
  await el.updateComplete;
  expect(dup).toHaveLength(1);
  expect((dup[0]?.detail as { rows: unknown[] }).rows).toHaveLength(2);
  expect(treeKeys(el)).toEqual(['x', 'x~2']);
  expect(warn).toHaveBeenCalled();
  const composite = await make(
    {
      getRowId: (row: unknown, parent: { id: string } | undefined) =>
        `${parent?.id ?? 'root'}:${(row as { name: string }).name}`,
    },
    [{ name: 'a', children: [{ name: 'b' }] }],
  );
  expect(composite.getNodeById('root:a')?.children[0]?.id).toBe('root:a:b');
  const keep = await make({ defaultExpandDepth: 0 }, treeNested());
  void keep.expandRow('a');
  keep.data = treeNested();
  await keep.updateComplete;
  expect(keep.isExpanded('a')).toBe(true);
  const numeric = await make({}, [{ id: 7, name: 'seven' }]);
  expect(numeric.getNodeById('7')?.id).toBe('7');
  expect(typeof numeric.getRootNodes()[0]?.id).toBe('string');
});

test('TREE-A01-F07 immutable updates keep nodes and report only the changed rows', async () => {
  const el = document.createElement('war-tree-grid');
  const changed = record(el, 'war-row-data-changed');
  const base = treeNested();
  el.immutableData = true;
  el.data = base;
  document.body.append(el);
  await el.updateComplete;
  const node = el.getNodeById('a2');
  const next = [
    base[0]!,
    {
      ...base[1]!,
      children: [
        { id: 'b1', name: 'Beta one' },
        { id: 'b2', name: 'New' },
      ],
    },
    base[2]!,
  ];
  next[0] = {
    ...base[0]!,
    children: [base[0]!.children![0]!, { id: 'a2', name: 'Alpha two edited' }],
  };
  el.data = next;
  await el.updateComplete;
  expect(el.getNodeById('a2')).toBe(node);
  expect(changed.map((e) => (e.detail as { id: string }).id).sort()).toEqual([
    'a',
    'a2',
    'b',
    'b1',
  ]);
  expect(el.getNodeById('b2')?.parent?.id).toBe('b');
  expect(el.getDirtyAggregateIds()).toEqual(
    expect.arrayContaining(['a', 'a2']),
  );
  const big = Array.from({ length: 50000 }, (_, i) => ({
    id: `n${i}`,
    name: 'x',
  }));
  const grid = await make({ immutableData: true }, big);
  const copy = [...big];
  for (let i = 0; i < 10; i++)
    copy[i * 5000] = { ...big[i * 5000]!, name: 'y' };
  const t = performance.now();
  grid.data = copy;
  await grid.updateComplete;
  expect(performance.now() - t).toBeLessThan(5000);
  expect(grid.getDirtyAggregateIds()).toHaveLength(10);
});

test('TREE-A01-F08 observable sources bind, coalesce, fail softly and unsubscribe once', async () => {
  const el = document.createElement('war-tree-grid');
  const errors = record(el, 'war-source-error');
  const done = record(el, 'war-source-complete');
  let observer:
    | { next(v: unknown): void; error(e: unknown): void; complete(): void }
    | undefined;
  const unsub = vi.fn();
  const source = { subscribe: (o: typeof observer) => ((observer = o), unsub) };
  const bound = record(el, 'war-data-bound');
  el.dataSource = source;
  document.body.append(el);
  await el.updateComplete;
  observer!.next([{ id: 'a', name: 'a' }]);
  observer!.next([
    { id: 'a', name: 'a' },
    { id: 'b', name: 'b' },
  ]);
  await treeDelay(40);
  await el.updateComplete;
  expect(bound).toHaveLength(1);
  expect(treeKeys(el)).toEqual(['a', 'b']);
  observer!.error(new Error('down'));
  expect(errors).toHaveLength(1);
  expect(treeKeys(el)).toEqual(['a', 'b']);
  observer!.complete();
  expect(done).toHaveLength(1);
  const other = { subscribe: () => ({ unsubscribe: vi.fn() }) };
  el.dataSource = other;
  await el.updateComplete;
  expect(unsub).toHaveBeenCalledTimes(1);
  el.remove();
  expect(unsub).toHaveBeenCalledTimes(1);
  // An async iterable is consumed until it ends.
  const iter = document.createElement('war-tree-grid');
  iter.dataSource = (async function* () {
    yield [{ id: 'i1', name: 'i1' }];
    await treeDelay(30);
    yield [{ id: 'i2', name: 'i2' }];
  })();
  document.body.append(iter);
  await treeDelay(100);
  await iter.updateComplete;
  expect(treeKeys(iter)).toEqual(['i2']);
});

test('TREE-A01-F09 a transaction removes, then updates, then adds and recalculates once', async () => {
  const el = await make({ defaultExpandDepth: -1 }, treeNested());
  const applied = record(el, 'war-transaction-applied');
  const before = el.getRecalcCount();
  const result = el.applyTransaction({
    remove: ['a2', 'nope'],
    update: [
      { id: 'c', name: 'Gamma 2' },
      { id: 'ghost', name: 'x' },
    ],
    add: [
      { id: 'n1', name: 'New' },
      { id: 'n2', name: 'New 2' },
    ],
    parentId: 'b',
    addIndex: 0,
  });
  expect(result.removed.map((n) => n.id)).toEqual(['a2']);
  expect(result.updated.map((n) => n.id)).toEqual(['c']);
  expect(result.added.map((n) => n.id)).toEqual(['n1', 'n2']);
  expect(result.notFound.sort()).toEqual(['ghost', 'nope']);
  expect(el.getNodeById('b')?.children.map((n) => n.id)).toEqual([
    'n1',
    'n2',
    'b1',
  ]);
  expect(el.getRecalcCount()).toBe(before + 1);
  expect(applied).toHaveLength(1);
  await el.updateComplete;
  expect(treeRow(el, 'c')?.textContent).toContain('Gamma 2');
  const flat = await make({ parentIdField: 'parentId' }, treeFlat());
  flat.applyTransaction({ add: [{ id: 'z', parentId: 'a', name: 'Z' }] });
  expect(flat.getNodeById('z')?.parent?.id).toBe('a');
  const paths = await make({ dataMode: 'path' }, [{ id: 'f', path: 'a/f' }]);
  paths.applyTransaction({ add: [{ id: 'g', path: 'a/g' }] });
  expect(paths.getNodeById('g')?.parent?.id).toBe('path:a');
});

test('TREE-A01-F10 moves keep identity, update parent ids and reject cycles and vetoes', async () => {
  const el = await make(
    { parentIdField: 'parentId', defaultExpandDepth: -1 },
    treeFlat(),
  );
  const moved = record(el, 'war-row-moved');
  const row = el.getNodeById('a2')?.row as { parentId: string };
  const node = el.getNodeById('a2');
  const ok = el.applyTransaction({
    move: [{ id: 'a2', newParentId: 'b', index: 99 }],
  });
  expect(ok.moved).toEqual([node]);
  expect(row.parentId).toBe('b');
  expect(el.getNodeById('b')?.children.at(-1)?.id).toBe('a2');
  expect(el.isExpanded('a')).toBe(true);
  expect(moved).toHaveLength(1);
  const cycle = el.applyTransaction({
    move: [{ id: 'a', newParentId: 'a1x' }],
  });
  expect(cycle.rejected).toEqual([{ id: 'a', reason: 'cycle' }]);
  el.canMove = (n) => n.id !== 'b';
  await el.updateComplete;
  const veto = el.applyTransaction({ move: [{ id: 'b', newParentId: null }] });
  expect(veto.rejected[0]?.reason).toBe('vetoed');
});

test('TREE-A01-F11 async transactions queue, merge updates and flush together', async () => {
  const el = await make({ asyncTransactionWaitMillis: 20 }, treeNested());
  const flushed = record(el, 'war-async-transactions-flushed');
  const before = el.getRecalcCount();
  const p1 = el.applyTransactionAsync({ update: [{ id: 'c', name: 'first' }] });
  const p2 = el.applyTransactionAsync({
    update: [{ id: 'c', name: 'last' }],
    add: [{ id: 'q', name: 'Q' }],
  });
  expect(el.getNodeById('c')?.row).toMatchObject({ name: 'Gamma' });
  const [r1, r2] = await Promise.all([p1, p2]);
  expect(r1.updated).toHaveLength(0);
  expect(r2.updated).toHaveLength(1);
  expect(el.getNodeById('c')?.row).toMatchObject({ name: 'last' });
  expect(el.getRecalcCount()).toBe(before + 1);
  expect(flushed).toHaveLength(1);
  const sync = el.applyTransactionAsync({ add: [{ id: 'w', name: 'W' }] });
  el.flushAsyncTransactions();
  expect((await sync).added).toHaveLength(1);
  const late = el.applyTransactionAsync({ add: [{ id: 'late', name: 'L' }] });
  el.remove();
  await expect(late).rejects.toMatchObject({ reason: 'destroyed' });
});

test('TREE-A01-F12 orphans and cycles follow their policy and are reported', async () => {
  const rows = [
    { id: 'r', parentId: null, name: 'r' },
    { id: 'o', parentId: 'missing', name: 'orphan' },
    { id: 'c1', parentId: 'c2', name: 'c1' },
    { id: 'c2', parentId: 'c1', name: 'c2' },
    { id: 's', parentId: 's', name: 'self' },
  ];
  const el = document.createElement('war-tree-grid');
  const reports = record(el, 'war-data-integrity-report');
  Object.assign(el, {
    data: rows,
    parentIdField: 'parentId',
    orphanPolicy: 'group',
    orphanGroupLabel: 'Lost',
  });
  document.body.append(el);
  await el.updateComplete;
  const report = reports.at(-1)?.detail as {
    orphans: string[];
    cycles: string[][];
  };
  expect(report.orphans).toEqual(['o']);
  expect(report.cycles).toHaveLength(2);
  expect(el.getNodeById('__orphans__')?.children.map((n) => n.id)).toEqual([
    'o',
  ]);
  expect(el.getNodeById('c1') && el.getNodeById('c2')).toBeDefined();
  const dropped = await make(
    { parentIdField: 'parentId', orphanPolicy: 'drop', cyclePolicy: 'drop' },
    rows,
  );
  expect(dropped.getNodeById('o')).toBeUndefined();
  expect(dropped.getNodeById('c1')).toBeUndefined();
  const strict = await make(
    { parentIdField: 'parentId', cyclePolicy: 'throw' },
    treeFlat(),
  );
  const errors = record(strict, 'war-data-error');
  strict.data = rows;
  await strict.updateComplete;
  expect(errors).toHaveLength(1);
  expect(strict.getNodeById('a')).toBeDefined();
  expect(strict.getNodeById('c1')).toBeUndefined();
});

test('TREE-A01-F13 children load once on expand with a loading state and shared identity', async () => {
  let calls = 0;
  let release!: (rows: unknown[]) => void;
  const loadChildren = vi.fn(() => {
    calls++;
    return new Promise<unknown[]>((resolve) => (release = resolve));
  });
  const el = await make({ loadChildren, hasChildrenField: 'more' }, [
    { id: 'p', name: 'P', more: true },
    { id: 'q', name: 'Q' },
  ]);
  const events = record(el, 'war-children-loaded');
  expect(el.getNodeById('p')?.loadState).toBe('idle');
  await treeClickToggle(el, 'p');
  await treeClickToggle(el, 'p');
  await treeClickToggle(el, 'p');
  expect(calls).toBe(1);
  expect(el.getNodeById('p')?.loadState).toBe('loading');
  expect(treeRow(el, 'p')?.getAttribute('aria-busy')).toBe('true');
  expect(
    (
      loadChildren.mock.calls[0] as unknown as [
        unknown,
        { signal: AbortSignal },
      ]
    )[1].signal,
  ).toBeInstanceOf(AbortSignal);
  void el.expandRow('p');
  release([{ id: 'p1', name: 'P1', more: false }]);
  await treeDelay();
  await el.updateComplete;
  expect(el.getNodeById('p')?.loadState).toBe('loaded');
  expect(el.getNodeById('p')?.childrenLoaded).toBe(true);
  expect(events).toHaveLength(1);
  expect(el.isLeafNode('p1')).toBe(true);
  expect(el.isExpanded('p')).toBe(true);
  expect(treeKeys(el)).toEqual(['p', 'p1', 'q']);
});

test('TREE-A01-F14 the child cache honours ttl, refresh, invalidation and eviction', async () => {
  let n = 0;
  const loadChildren = vi.fn(async () => [{ id: `k${++n}`, name: 'k' }]);
  const el = await make({ loadChildren, childCacheTtlMs: 0 }, [
    { id: 'p', name: 'P' },
  ]);
  void el.expandRow('p');
  await treeDelay();
  void el.collapseRow('p');
  void el.expandRow('p');
  await treeDelay();
  expect(loadChildren).toHaveBeenCalledTimes(2);
  expect(el.getNodeById('p')?.children.map((c) => c.id)).toEqual(['k2']);
  let release!: (v: unknown[]) => void;
  loadChildren.mockImplementationOnce(
    () =>
      new Promise<{ id: string; name: string }[]>(
        (r) => (release = r as (v: unknown[]) => void),
      ),
  );
  const refresh = el.refreshNode('p');
  await el.updateComplete;
  expect(treeKeys(el)).toEqual(['p', 'k2']);
  release([
    { id: 'k2', name: 'kept' },
    { id: 'k9', name: 'new' },
  ]);
  await refresh;
  expect(el.getNodeById('p')?.children.map((c) => c.id)).toEqual(['k2', 'k9']);
  expect(el.isExpanded('p')).toBe(true);
  el.invalidateNode('p');
  expect(el.getNodeById('p')?.loadState).toBe('idle');
  const evict = document.createElement('war-tree-grid');
  const evicted = record(evict, 'war-cache-evict');
  evict.data = [
    { id: 'x', name: 'x' },
    { id: 'y', name: 'y' },
    { id: 'z', name: 'z' },
  ];
  Object.assign(evict, {
    loadChildren: async (node: { id: string }) => [
      { id: `${node.id}1`, name: 'c' },
    ],
    maxCachedNodes: 1,
  });
  document.body.append(evict);
  await evict.updateComplete;
  for (const id of ['x', 'y']) {
    void evict.expandRow(id);
    await treeDelay();
    void evict.collapseRow(id);
  }
  expect(evicted.map((e) => (e.detail as { id: string }).id)).toEqual(['x']);
  evict.invalidateAll();
  expect(evict.getNodeById('y')?.loadState).toBe('idle');
});

test('TREE-A01-F15 retries follow the policy and the error row can retry', async () => {
  const errors: unknown[] = [];
  let fail = 3;
  const loadChildren = vi.fn(async () => {
    if (fail-- > 0) throw new Error('nope');
    return [{ id: 'ok', name: 'ok' }];
  });
  const el = document.createElement('war-tree-grid');
  el.addEventListener('war-children-load-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  Object.assign(el, {
    data: [{ id: 'p', name: 'P' }],
    loadChildren,
    childLoadRetry: { count: 2, baseMs: 1, backoff: 'exponential', maxMs: 100 },
  });
  document.body.append(el);
  await el.updateComplete;
  void el.expandRow('p');
  await treeDelay(50);
  await el.updateComplete;
  expect(loadChildren).toHaveBeenCalledTimes(3);
  expect(errors).toHaveLength(1);
  expect((errors[0] as { attempts: number }).attempts).toBe(3);
  expect(el.model.retryDelayFor(1)).toBe(1);
  expect(el.model.retryDelayFor(4)).toBe(8);
  expect(el.model.retryDelayFor(20)).toBe(100);
  const retry = el.shadowRoot?.querySelector<HTMLButtonElement>('button.retry');
  expect(retry).not.toBeNull();
  expect(retry?.tabIndex).toBeGreaterThanOrEqual(0);
  retry?.click();
  await treeDelay(20);
  await el.updateComplete;
  expect(el.getNodeById('p')?.loadState).toBe('loaded');
  const stop = await make(
    {
      loadChildren: vi.fn(async () => Promise.reject(new Error('x'))),
      childLoadRetry: { count: 5, baseMs: 1, isRetryable: () => false },
    },
    [{ id: 'p', name: 'P' }],
  );
  void stop.expandRow('p');
  await treeDelay(20);
  expect(
    (stop.model.opt.loadChildren as ReturnType<typeof vi.fn>).mock.calls,
  ).toHaveLength(1);
});

test('TREE-A01-F16 superseded and removed loads are aborted and never mutate the tree', async () => {
  const signals: AbortSignal[] = [];
  const resolvers: ((v: unknown[]) => void)[] = [];
  const loadChildren = vi.fn(
    (_n: unknown, ctx: { signal: AbortSignal }) =>
      new Promise<unknown[]>((resolve) => {
        signals.push(ctx.signal);
        resolvers.push(resolve);
      }),
  );
  const el = await make({ loadChildren, abortOnCollapse: true }, [
    { id: 'p', name: 'P' },
    { id: 'q', name: 'Q' },
  ]);
  const aborted = record(el, 'war-children-load-aborted');
  void el.expandRow('p');
  void el.refreshNode('p');
  expect(signals[0]?.aborted).toBe(true);
  expect(aborted.at(-1)?.detail).toEqual({ id: 'p', reason: 'superseded' });
  resolvers[0]!([{ id: 'stale', name: 'stale' }]);
  resolvers[1]!([{ id: 'fresh', name: 'fresh' }]);
  await treeDelay();
  expect(el.getNodeById('p')?.children.map((c) => c.id)).toEqual(['fresh']);
  expect(el.getNodeById('stale')).toBeUndefined();
  el.invalidateNode('p');
  void el.expandRow('q');
  void el.collapseRow('q');
  expect(aborted.at(-1)?.detail).toEqual({ id: 'q', reason: 'collapsed' });
  void el.expandRow('q');
  el.applyTransaction({ remove: ['q'] });
  expect(aborted.at(-1)?.detail).toEqual({ id: 'q', reason: 'removed' });
  const errors = record(el, 'war-children-load-error');
  void el.expandRow('p');
  el.remove();
  expect(errors).toHaveLength(0);
});

test('TREE-A01-F17 children load in pages with a load more row and a total count', async () => {
  const requests: unknown[] = [];
  const loadChildren = vi.fn(
    async (_n: unknown, ctx: { cursor?: unknown; pageSize?: number }) => {
      requests.push([ctx.cursor, ctx.pageSize]);
      const from = (ctx.cursor as number | undefined) ?? 0;
      return {
        rows: Array.from({ length: 2 }, (_, i) => ({
          id: `c${from + i}`,
          name: `c${from + i}`,
        })),
        nextCursor: from + 2 < 5 ? from + 2 : undefined,
        totalCount: 5,
      };
    },
  );
  const el = await make({ loadChildren, childPageSize: 2 }, [
    { id: 'p', name: 'P' },
  ]);
  void el.expandRow('p');
  await treeDelay();
  await el.updateComplete;
  expect(requests).toEqual([[undefined, 2]]);
  expect(treeRow(el, 'c0')?.getAttribute('aria-setsize')).toBe('5');
  const more = el.shadowRoot?.querySelector<HTMLButtonElement>('button.more');
  expect(more).not.toBeNull();
  void Promise.all([el.loadMoreChildren('p'), el.loadMoreChildren('p')]);
  await treeDelay();
  await el.updateComplete;
  expect(requests).toEqual([
    [undefined, 2],
    [2, 2],
  ]);
  expect(el.getNodeById('p')?.children.map((c) => c.id)).toEqual([
    'c0',
    'c1',
    'c2',
    'c3',
  ]);
  await el.refreshNode('p');
  expect(el.getNodeById('p')?.children).toHaveLength(2);
});

test('TREE-A01-F18 server mode requests levels by route and refetches when sort changes', async () => {
  const getRows = vi.fn(
    async (req: { parentRoute: string[]; sortModel: unknown[] }) => ({
      rows:
        req.parentRoute.length === 0
          ? [
              { id: 's1', name: 'S1', hasKids: true },
              { id: 's2', name: 'S2' },
            ]
          : [{ id: `${req.parentRoute.at(-1)}-k`, name: 'kid' }],
    }),
  );
  const el = document.createElement('war-tree-grid');
  Object.assign(el, {
    rowModel: 'server',
    serverDataSource: { getRows },
    hasChildrenField: 'hasKids',
  });
  document.body.append(el);
  await treeDelay(10);
  await el.updateComplete;
  expect(getRows.mock.calls[0]?.[0]).toMatchObject({
    parentRoute: [],
    startRow: 0,
  });
  void el.expandRow('s1');
  await treeDelay(10);
  expect(getRows.mock.calls[1]?.[0].parentRoute).toEqual(['s1']);
  el.sortModel = [{ colId: 'name', sort: 'desc' }];
  await el.updateComplete;
  await treeDelay(20);
  expect(getRows.mock.calls.length).toBeGreaterThanOrEqual(4);
  expect(getRows.mock.calls.at(-1)?.[0].sortModel).toEqual([
    { colId: 'name', sort: 'desc' },
  ]);
  expect(el.isExpanded('s1')).toBe(true);
  expect(el.getNodeById('s1-k')).toBeDefined();
  await el.refreshServerSide({ route: ['s1'], purge: true });
  expect(el.getNodeById('s1-k')).toBeDefined();
});

test('TREE-A01-F19 known child counts reserve rows and load only the requested ranges', async () => {
  const ranges: [number, number][] = [];
  const loaded = vi.fn();
  const el = await make(
    {
      childCountField: 'count',
      loadChildrenRange: async (_n: unknown, start: number, end: number) => {
        ranges.push([start, end]);
        return Array.from({ length: end - start }, (_, i) => ({
          id: `r${start + i}`,
          name: `r${start + i}`,
        }));
      },
      rangeLoadDebounceMs: 5,
      rangeBuffer: 2,
      viewportRows: 6,
    },
    [{ id: 'p', name: 'P', count: 1000 }],
  );
  el.addEventListener('war-range-loaded', loaded);
  void el.expandRow('p');
  await el.updateComplete;
  expect(treeKeys(el).some((k) => k.includes('#placeholder'))).toBe(true);
  await treeDelay(30);
  await el.updateComplete;
  expect(ranges).toHaveLength(1);
  expect(ranges[0]![0]).toBe(0);
  expect(ranges[0]![1]).toBeLessThan(40);
  expect(treeRow(el, 'r0')?.getAttribute('aria-setsize')).toBe('1000');
  expect(loaded).toHaveBeenCalled();
});

test('TREE-A01-F20 nodes are read only and traversal never loads children', async () => {
  const loadChildren = vi.fn(async () => []);
  const el = await make(
    { loadChildren, hasChildrenField: 'x', defaultExpandDepth: -1 },
    treeNested(),
  );
  const node = el.getNodeById('a1x')!;
  expect(node.path).toEqual(['a', 'a1']);
  expect(el.getAncestors('a1x').map((n) => n.id)).toEqual(['a', 'a1']);
  expect(() => {
    (node as unknown as { id: string }).id = 'hack';
  }).toThrow(TypeError);
  expect(Object.isFrozen(node)).toBe(true);
  const seen: string[] = [];
  el.walkSubtree('a', (n) => {
    seen.push(n.id);
    return n.id !== 'a1';
  });
  expect(seen).toEqual(['a', 'a1']);
  el.forEachNode(() => undefined);
  expect(el.findNodes((n) => n.level === 0)).toHaveLength(3);
  expect(loadChildren).not.toHaveBeenCalled();
  expect(nodeState(node).loadState).toBe('idle');
  const wide = Array.from({ length: 100000 }, (_, i) => ({
    id: `w${i}`,
    name: 'w',
  }));
  const grid = await make({}, wide);
  const t = performance.now();
  let count = 0;
  grid.forEachNode(() => count++);
  expect(count).toBe(100000);
  expect(performance.now() - t).toBeLessThan(2000);
});

test('TREE-A01-F21 expansion state serialises and restores lazy paths with reports', async () => {
  const tree: Record<string, { id: string; name: string }[]> = {
    root: [{ id: 'l1', name: 'L1' }],
    l1: [{ id: 'l2', name: 'L2' }],
    l2: [{ id: 'l3', name: 'L3' }],
  };
  const loadChildren = vi.fn(async (n: { id: string }) => tree[n.id] ?? []);
  const el = await make({ loadChildren }, [{ id: 'root', name: 'Root' }]);
  const restored = record(el, 'war-expansion-restored');
  const state = {
    version: 1,
    expanded: ['root', 'l1', 'gone'],
    routes: [['root'], ['root', 'l1'], ['gone', 'x']],
  };
  expect(JSON.parse(JSON.stringify(el.getExpansionState()))).toMatchObject({
    version: 1,
    expanded: [],
    routes: [],
  });
  const result = await el.restoreExpansionState(state);
  expect(result.missing).toContain('gone');
  expect(el.isExpanded('root')).toBe(true);
  expect(el.isExpanded('l1')).toBe(true);
  expect(loadChildren).toHaveBeenCalledTimes(2);
  expect(restored).toHaveLength(1);
  const saved = el.getExpansionState();
  expect(saved.routes).toContainEqual(['root', 'l1']);
  const limited = await make({ loadChildren, maxRestoreDepth: 1 }, [
    { id: 'root', name: 'Root' },
  ]);
  await limited.restoreExpansionState(state);
  expect(limited.isExpanded('l1')).toBe(false);
  const failing = await make(
    {
      loadChildren: async () => {
        throw new Error('x');
      },
    },
    [{ id: 'root', name: 'Root' }],
  );
  const report = await failing.restoreExpansionState(state);
  expect(report.failed).toContain('root');
  void treeKey;
});
