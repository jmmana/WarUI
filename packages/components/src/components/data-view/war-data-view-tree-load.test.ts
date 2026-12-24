/** DATA-A05 F15 and F16 tree rows, lazy ones too, from the component entry alone. Layout is checked in e2e. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import { handleDelay, handleUntil, createList, getAll, getOne, getRowKeys, getEvents, type Row } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

const flat: Row[] = [
  { id: 'src', name: 'src' },
  { id: 'app', name: 'app', parent: 'src' },
  { id: 'main', name: 'main', parent: 'app' },
  { id: 'doc', name: 'doc' },
];
const nested: Row[] = [
  { id: 'src', name: 'src', kids: [{ id: 'app', name: 'app', kids: [{ id: 'main', name: 'main' }] }] },
  { id: 'doc', name: 'doc' },
];
const byParent = { idField: 'id', parentIdField: 'parent' };
const shape = (view: WarDataView): string[] =>
  getAll(view, '[data-war-row]').map((row) => `${row.dataset['key']}:${row.getAttribute('aria-level')}:${row.getAttribute('aria-expanded')}`);

describe('F15 tree', () => {
  it('draws flat and nested data alike, with no toggle on leaves', async () => {
    const a = createList({ data: flat, treeData: byParent });
    const b = createList({ data: nested, treeData: { childrenField: 'kids', idField: 'id' } });
    for (const view of [a, b]) {
      await handleUntil(() => shape(view).length === 2, 'roots');
      expect(getAll(view, '[part="tree-toggle"]')).toHaveLength(1);
      view.expandItem('src');
      await handleUntil(() => shape(view).length === 3, 'open');
    }
    expect(shape(a)).toEqual(shape(b));
  });

  it('reveals a deep item even when asked before the first draw', async () => {
    const view = createList({ data: flat, treeData: byParent });
    view.expandToItem('main');
    await handleUntil(() => getRowKeys(view).includes('main'), 'revealed');
  });

  it('breaks cycles, roots orphans and says so', async () => {
    const warnings: string[] = [];
    const warn = console.warn;
    console.warn = (text: string) => void warnings.push(text);
    try {
      const view = createList({ treeData: byParent });
      const errors = getEvents(view, 'tree-error');
      view.data = [{ id: 'p', parent: 'q' }, { id: 'q', parent: 'p' }, { id: 'o', parent: 'none' }];
      await handleUntil(() => getRowKeys(view).includes('o') && errors.length > 1, 'errors');
      expect(errors.map((e) => e['kind']).sort()).toEqual(['cycle', 'orphan']);
      expect(warnings.join()).toContain('orphan');
    } finally {
      console.warn = warn;
    }
  });
});

describe('F16 lazy children', () => {
  const start = async (loadChildren: (item: Row, context: { signal: AbortSignal }) => Promise<Row[]>) => {
    const view = createList({ data: [{ id: 'm', lead: true }], treeData: { ...byParent, hasChildrenField: 'lead', loadChildren } });
    await handleUntil(() => getOne(view, '[part="tree-toggle"]'), 'toggle');
    return view;
  };

  it('loads once, keeps it, and reloads on request', async () => {
    let calls = 0;
    const view = await start(async () => {
      calls++;
      await handleDelay(20);
      return [{ id: 'kid' }];
    });
    view.expandItem('m');
    view.expandItem('m');
    await handleUntil(() => getRowKeys(view).includes('kid'), 'kid');
    view.collapseItem('m');
    view.expandItem('m');
    await handleDelay(50);
    expect(calls).toBe(1);
    view.reloadChildren('m');
    await handleUntil(() => calls === 2, 'again');
  });

  it('aborts on collapse and inserts nothing late', async () => {
    let signal: AbortSignal | undefined;
    const view = await start(async (_, context) => {
      signal = context.signal;
      await handleDelay(40);
      return [{ id: 'late' }];
    });
    view.expandItem('m');
    await handleUntil(() => getOne(view, '[part="tree-loading"]'), 'loading');
    view.collapseItem('m');
    expect(signal!.aborted).toBe(true);
    await handleDelay(80);
    expect(getRowKeys(view)).toEqual(['m']);
  });

  it('says when a node turns out empty', async () => {
    const view = await start(() => Promise.resolve([]));
    getOne(view, '[part="tree-toggle"]').click();
    await handleUntil(() => getOne(view, '[part="tree-empty"]'), 'empty');
    expect(getAll(view, '[part="tree-toggle"]')).toHaveLength(0);
  });

  it('offers a retry and reports the failure', async () => {
    let calls = 0;
    const view = await start(() => (calls++ ? Promise.resolve([{ id: 'kid' }]) : Promise.reject(new Error('no'))));
    const errors = getEvents(view, 'children-load-error');
    getOne(view, '[part="tree-toggle"]').click();
    await handleUntil(() => getOne(view, '[part="tree-retry"]'), 'retry');
    expect(errors[0]!['key']).toBe('m');
    getOne(view, '[part="tree-retry"]').click();
    await handleUntil(() => getRowKeys(view).includes('kid'), 'kid');
  });
});
