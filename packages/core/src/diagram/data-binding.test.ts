import { expect, test } from 'vitest';
import {
  DiagramChangeTracker,
  DiagramLazyChildren,
  DiagramViewportLoader,
  diagramApplyDeltas,
  diagramApplyPatches,
  diagramBatchUpdate,
  diagramChangePatches,
  diagramExportModel,
  diagramFromAdjacency,
  diagramFromMatrix,
  diagramFromNested,
  diagramFromParentKeys,
  diagramImportModel,
  diagramResolveField,
  diagramRestAdapter,
  diagramSyncChanges,
  diagramValidateData,
  diagramWriteBack,
  type BoundNode,
} from './data-binding.js';

const rows = [
  { empId: 1, boss: null, name: 'Ada' },
  { empId: 2, boss: 1, name: 'Bo' },
  { empId: 3, boss: 1, name: 'Cy' },
];
test('mapping shapes', () => {
  const r = diagramFromParentKeys(rows, {
    key: 'empId',
    parent: 'boss',
    text: (x) => x.name.toUpperCase(),
  });
  expect(r.nodes.map((n) => n.text)).toEqual(['ADA', 'BO', 'CY']);
  expect(r.edges.map((e) => e.id)).toEqual(['1->2', '1->3']);
  expect(r.nodes[0]!.source).toBe(rows[0]);
  const t = diagramFromNested(
    [{ id: 'a', children: [{ id: 'b', children: [{ id: 'c' }] }] }],
    { key: 'id' },
  );
  expect(t.edges.map((e) => e.id)).toEqual(['a->b', 'b->c']);
  expect(
    diagramFromAdjacency(
      { a: ['b', 'c'], b: ['c'] },
      { a: { text: 'Alpha' } },
    ).nodes.map((n) => n.text),
  ).toEqual(['Alpha', 'b', 'c']);
  const m = diagramFromMatrix(
    [
      [0, 2],
      [0, 0],
    ],
    ['x', 'y'],
  );
  expect(m.edges).toEqual([{ id: 'x->y', from: 'x', to: 'y', weight: 2 }]);
  expect(diagramResolveField({ n: 'q' }, 'n')).toBe('q');
});
test('validation', () => {
  const issues = diagramValidateData(
    [{ id: 'a' }, { id: 'a' }, { id: 1 }, { id: 'b' }],
    [
      { from: 'a', to: 'zzz' },
      { from: 'a', to: 'b' },
      { from: 'b', to: 'a' },
    ],
  );
  expect(issues.map((i) => i.kind).sort()).toEqual([
    'cycle',
    'dangling-edge',
    'duplicate-key',
    'type-mismatch',
  ]);
  expect(diagramValidateData([{ id: 'a' }], [])).toEqual([]);
});
test('write back and patches', () => {
  const src = [{ id: 'a', text: 'x' }];
  diagramWriteBack(src, { op: 'update', key: 'a', patch: { text: 'y' } });
  expect(src[0]!.text).toBe('y');
  diagramWriteBack(src, { op: 'add', key: 'b', item: { id: 'b', text: 'n' } });
  diagramWriteBack(src, { op: 'remove', key: 'a' });
  expect(src.map((s) => s.id)).toEqual(['b']);
  const prev: BoundNode[] = [
    { id: 'a', text: 'x' },
    { id: 'b', text: 'y' },
  ];
  const next: BoundNode[] = [
    { id: 'a', text: 'z' },
    { id: 'c', text: 'n' },
  ];
  const p = diagramChangePatches(prev, next);
  expect(p.map((x) => x.op)).toEqual(['update', 'add', 'remove']);
  expect(diagramApplyPatches(prev, p)).toEqual(next);
  expect(
    diagramApplyDeltas(prev, [{ op: 'remove', id: 'a' }]).map((n) => n.id),
  ).toEqual(['b']);
});
test('tracker', () => {
  const t = new DiagramChangeTracker([{ id: 'a', text: 'x', color: 'p' }]);
  t.update('a', { text: 'y', color: 'q' });
  t.add({ id: 'n' });
  expect(t.changes).toEqual({ added: ['n'], removed: [], modified: ['a'] });
  expect(t.dirtyFields('a').sort()).toEqual(['color', 'text']);
  t.revertField('a', 'color');
  expect(t.dirtyFields('a')).toEqual(['text']);
  t.revertItem('a');
  expect(t.isDirty('a')).toBe(false);
  t.reject();
  expect(t.isDirty()).toBe(false);
  t.remove('a');
  t.accept();
  expect(t.items).toEqual([]);
  let flushed = 0;
  expect(
    diagramBatchUpdate(
      () => 5,
      () => flushed++,
    ),
  ).toBe(5);
  expect(flushed).toBe(1);
});
test('lazy children', async () => {
  let fail = true;
  const l = new DiagramLazyChildren('p', (_id, { page }) =>
    fail
      ? Promise.reject(new Error('x'))
      : Promise.resolve({ items: [page], hasMore: page < 1 }),
  );
  await l.expand();
  expect(l.status).toBe('error');
  fail = false;
  await l.retry();
  await l.loadMore();
  expect(l.items).toEqual([0, 1]);
  expect(l.hasMore).toBe(false);
  const slow = new DiagramLazyChildren<number>(
    'p',
    (_i, { signal }) =>
      new Promise((_r, rej) =>
        signal.addEventListener('abort', () => rej(new Error('abort'))),
      ),
  );
  const pending = slow.expand();
  slow.cancel();
  await pending;
  expect(slow.status).toBe('idle');
});
test('adapters, sync, export, viewport', async () => {
  const calls: string[] = [];
  const a = diagramRestAdapter({
    baseUrl: '/api/graph',
    headers: { a: 'b' },
    fetch: (url, init) => {
      calls.push(`${init?.method ?? 'GET'} ${url}`);
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve(
            init?.method === 'POST'
              ? { keys: { tmp: 'srv' } }
              : { nodes: [{ id: 'a' }], edges: [] },
          ),
      });
    },
  });
  expect((await a.load()).nodes).toHaveLength(1);
  await a.loadChildren!('a', 2);
  expect(calls[1]).toBe('GET /api/graph/a/children?page=2');
  const s = await diagramSyncChanges(
    a,
    { added: [{ id: 'tmp' }], modified: [{ id: 'm' }], removed: ['r'] },
    'item',
  );
  expect(s.calls).toBe(3);
  expect(s.keys).toEqual({ tmp: 'srv' });
  expect(
    (
      await diagramSyncChanges(
        { load: () => Promise.resolve({ nodes: [], edges: [] }) },
        { added: [], modified: [], removed: [] },
      )
    ).calls,
  ).toBe(0);
  const json = diagramExportModel(
    [{ id: 'a', text: 'T' }],
    { text: 'label' },
    { zoom: 2, x: 0, y: 0 },
  );
  expect(json).toContain('"label":"T"');
  expect(diagramImportModel(json, { text: 'label' })).toEqual({
    nodes: [{ id: 'a', text: 'T' }],
    view: { zoom: 2, x: 0, y: 0 },
  });
  const v = new DiagramViewportLoader(1000);
  const miss = v.missing({ x: 0, y: 0, width: 1500, height: 100 });
  expect(miss).toHaveLength(2);
  miss.forEach((r) => v.markLoaded(r));
  expect(v.missing({ x: 0, y: 0, width: 1500, height: 100 })).toEqual([]);
});
