import { describe, expect, it, vi } from 'vitest';
import {
  createTreeData,
  describeTreeChange,
  TreeDataError,
  type TreeChangeRecord,
  type TreeDataChange,
  type TreeDataSource,
  type TreeEmission,
  type TreeItem,
  type TreeObserver,
} from './data-store.js';

const tree: readonly TreeItem[] = [
  {
    key: 'a',
    label: 'A',
    children: [
      { key: 'a1', label: 'A1' },
      { key: 'a2', label: 'A2' },
    ],
  },
  { key: 'b', label: 'B' },
];

function outline(items: readonly TreeItem[]): string {
  return items
    .map((item) =>
      item.children
        ? `${String(item.key)}(${outline(item.children)})`
        : String(item.key),
    )
    .join(',');
}

function codeOf(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    return (error as TreeDataError).code;
  }
  return undefined;
}

function subject(form: 'function' | 'object' = 'function') {
  let observer: TreeObserver<TreeEmission> | undefined;
  let unsubscribed = 0;
  const release = () => {
    unsubscribed++;
  };
  const source: TreeDataSource = {
    subscribe(o) {
      observer = o;
      return form === 'function' ? release : { unsubscribe: release };
    },
  };
  return {
    source,
    next: (value: TreeEmission) => observer?.next(value),
    error: (error: unknown) => observer?.error?.(error),
    complete: () => observer?.complete?.(),
    get unsubscribed() {
      return unsubscribed;
    },
  };
}

function watch(store: ReturnType<typeof createTreeData>) {
  const changes: TreeDataChange[] = [];
  store.on('dataChange', (change) => changes.push(change));
  return changes;
}

describe('observable data source binding (F13)', () => {
  it('applies snapshot emissions through reconciliation', () => {
    const feed = subject();
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.setDataSource(feed.source);
    feed.next([...tree, { key: 'c', label: 'C' }]);
    expect(outline(store.getData())).toBe('a(a1,a2),b,c');
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ origin: 'observable', added: ['c'] });
    expect(changes[0]?.updated).toEqual([]);
  });

  it('processes only affected nodes in changeRecords mode with one event per emission', () => {
    const feed = subject();
    const store = createTreeData({ data: tree, sourceMode: 'changeRecords' });
    const changes = watch(store);
    store.setDataSource(feed.source);
    feed.next({ op: 'update', key: 'a1', patch: { label: 'New' } });
    expect(changes[0]).toMatchObject({ updated: ['a1'], added: [], removed: [] });
    const records: TreeChangeRecord[] = [
      { op: 'add', key: 'x', parentKey: 'b', fields: { label: 'X' } },
      { op: 'move', key: 'a2', parentKey: 'b', index: 0 },
      { op: 'remove', key: 'a1' },
    ];
    feed.next(records);
    expect(changes).toHaveLength(2);
    expect(outline(store.getData())).toBe('a,b(a2,x)');
    expect(changes[1]).toMatchObject({
      added: ['x'],
      removed: ['a1'],
      moved: ['a2'],
    });
  });

  it('accepts a synchronous emission during subscribe', () => {
    const source: TreeDataSource = {
      subscribe(observer) {
        observer.next(tree);
        return () => undefined;
      },
    };
    const store = createTreeData({ dataSource: source });
    expect(outline(store.getData())).toBe('a(a1,a2),b');
  });

  it('accepts both unsubscribe forms and unsubscribes on replace, disconnect and destroy', () => {
    const fn = subject('function');
    const obj = subject('object');
    const store = createTreeData({ dataSource: fn.source });
    store.setDataSource(obj.source);
    expect(fn.unsubscribed).toBe(1);
    fn.next([{ key: 'ignored' }]);
    expect(store.getData()).toEqual([]);
    store.setDataSource(undefined);
    expect(obj.unsubscribed).toBe(1);
    const last = subject();
    const other = createTreeData({ dataSource: last.source });
    other.destroy();
    other.destroy();
    expect(last.unsubscribed).toBe(1);
    last.next(tree);
    expect(other.getData()).toEqual([]);
    expect(codeOf(() => other.addNodes([{ key: 'z' }]))).toBe('destroyed');
  });

  it('surfaces stream errors as dataError and releases the subscription', () => {
    const feed = subject();
    const store = createTreeData({ data: tree, dataSource: feed.source });
    const errors: unknown[] = [];
    store.on('dataError', (event) => errors.push(event));
    const boom = new Error('socket closed');
    feed.error(boom);
    expect(errors).toEqual([{ source: 'observable', error: boom }]);
    expect(feed.unsubscribed).toBe(1);
    feed.next([]);
    expect(outline(store.getData())).toBe('a(a1,a2),b');
  });

  it('reports invalid emissions as dataError and leaves data unchanged', () => {
    const feed = subject();
    const store = createTreeData({
      data: tree,
      sourceMode: 'changeRecords',
      dataSource: feed.source,
    });
    const errors = vi.fn();
    store.on('dataError', errors);
    feed.next([
      { op: 'remove', key: 'b' },
      { op: 'update', key: 'missing', patch: {} },
    ]);
    expect(errors).toHaveBeenCalledOnce();
    expect(outline(store.getData())).toBe('a(a1,a2),b');
  });

  it('keeps data and releases the subscription when the stream completes', () => {
    const feed = subject();
    const store = createTreeData({ dataSource: feed.source });
    feed.next(tree);
    feed.complete();
    expect(feed.unsubscribed).toBe(1);
    feed.next([]);
    expect(outline(store.getData())).toBe('a(a1,a2),b');
  });

  it('reports a throwing subscribe as dataError', () => {
    const store = createTreeData();
    const errors = vi.fn();
    store.on('dataError', errors);
    store.setDataSource({
      subscribe() {
        throw new Error('nope');
      },
    });
    expect(errors).toHaveBeenCalledOnce();
  });
});

describe('imperative node mutation API (F14)', () => {
  it('inserts at an index and clamps out-of-range indexes', () => {
    const store = createTreeData({ data: tree });
    store.addNodes([{ key: 'x' }], { parentKey: 'a', index: 1 });
    expect(outline(store.getData())).toBe('a(a1,x,a2),b');
    store.addNodes([{ key: 'y' }], { index: 99 });
    store.addNodes([{ key: 'z' }], { index: -5 });
    expect(outline(store.getData())).toBe('z,a(a1,x,a2),b,y');
  });

  it('rejects an existing key and unknown parents without changing data', () => {
    const store = createTreeData({ data: tree });
    expect(codeOf(() => store.addNodes([{ key: 'n' }, { key: 'a1' }]))).toBe(
      'duplicate-key',
    );
    expect(codeOf(() => store.addNodes([{ key: 'n' }], { parentKey: 'zz' }))).toBe(
      'unknown-key',
    );
    expect(store.has('n')).toBe(false);
  });

  it('merges a shallow patch and reports only that node as updated', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.updateNode('a1', { label: 'New', extra: 1 });
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ updated: ['a1'], added: [], moved: [] });
    expect(store.getData()[0]?.children?.[0]).toEqual({
      key: 'a1',
      label: 'New',
      extra: 1,
    });
    store.updateNode('a1', { label: 'New' });
    expect(changes).toHaveLength(1);
    expect(codeOf(() => store.updateNode('a1', { key: 'q' }))).toBe(
      'invalid-operation',
    );
  });

  it('removes subtrees and reports every removed key', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.removeNodes(['a', 'missing']);
    expect(outline(store.getData())).toBe('b');
    expect(changes[0]?.removed).toEqual(['a', 'a1', 'a2']);
    expect(store.has('a1')).toBe(false);
  });

  it('moves nodes and rejects a move into a descendant', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.moveNode('b', { parentKey: 'a', index: 0 });
    expect(outline(store.getData())).toBe('a(b,a1,a2)');
    expect(changes[0]?.moved).toEqual(['b']);
    expect(codeOf(() => store.moveNode('a', { parentKey: 'a1' }))).toBe(
      'invalid-move',
    );
    expect(codeOf(() => store.moveNode('a', { parentKey: 'a' }))).toBe(
      'invalid-move',
    );
    store.moveNode('a2', { parentKey: 'a', index: 0 });
    expect(outline(store.getData())).toBe('a(a2,b,a1)');
    expect(changes[1]?.moved).toContain('a2');
  });

  it('returns the new snapshot in immutable mode and leaves the store untouched', () => {
    const store = createTreeData({ data: tree, immutable: true });
    const changes = watch(store);
    const next = store.addNodes([{ key: 'x' }], { parentKey: 'b' });
    expect(next && outline(next)).toBe('a(a1,a2),b(x)');
    expect(outline(store.getData())).toBe('a(a1,a2),b');
    expect(changes).toHaveLength(0);
    if (next) store.setData(next);
    expect(outline(store.getData())).toBe('a(a1,a2),b(x)');
    expect(changes[0]).toMatchObject({ added: ['x'], updated: [] });
    expect(codeOf(() => store.moveNode('a', { parentKey: 'a1' }))).toBe(
      'invalid-move',
    );
  });

  it('keeps node identity across setData reloads', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.setData(tree.map((item) => ({ ...item })));
    expect(changes).toHaveLength(0);
  });
});

describe('batched transactions (F15)', () => {
  it('emits exactly one combined dataChange and flattens nested batches', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.batch(() => {
      store.addNodes([{ key: 'x' }, { key: 'y' }]);
      store.moveNode('b', { parentKey: 'a' });
      store.batch(() => store.updateNode('a1', { label: 'z' }));
    });
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({
      added: ['x', 'y'],
      updated: ['a1'],
      moved: ['b'],
      summary: '2 items added, 1 item updated, 1 item moved',
    });
  });

  it('summarizes bulk additions in a single announcement', () => {
    const store = createTreeData();
    const changes = watch(store);
    store.batch(() => {
      for (let i = 0; i < 500; i++) store.addNodes([{ key: i }]);
    });
    expect(changes).toHaveLength(1);
    expect(changes[0]?.summary).toBe('500 items added');
    expect(describeTreeChange({ added: [], updated: [], removed: [], moved: [] })).toBe(
      '',
    );
  });

  it('restores the pre-batch state when rollbackOnError is on', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    const before = store.getData();
    expect(() =>
      store.batch(() => {
        store.addNodes([{ key: 'x' }]);
        store.removeNodes(['a']);
        throw new Error('midway');
      }),
    ).toThrow('midway');
    expect(store.getData()).toBe(before);
    expect(changes).toHaveLength(0);
  });

  it('commits partial work once and rethrows when rollbackOnError is off', () => {
    const store = createTreeData({ data: tree, rollbackOnError: false });
    const changes = watch(store);
    expect(() =>
      store.batch(() => {
        store.addNodes([{ key: 'x' }]);
        throw new Error('midway');
      }),
    ).toThrow('midway');
    expect(store.has('x')).toBe(true);
    expect(changes).toHaveLength(1);
    expect(() =>
      store.batch(
        () => {
          store.addNodes([{ key: 'y' }]);
          throw new Error('again');
        },
        { rollbackOnError: true },
      ),
    ).toThrow('again');
    expect(store.has('y')).toBe(false);
  });

  it('emits nothing for an empty batch or a net-zero change', () => {
    const store = createTreeData({ data: tree });
    const changes = watch(store);
    store.batch(() => undefined);
    store.batch(() => {
      store.addNodes([{ key: 't' }]);
      store.removeNodes(['t']);
    });
    expect(changes).toHaveLength(0);
  });

  it('rejects asynchronous callbacks and rolls them back', () => {
    const store = createTreeData({ data: tree, rollbackOnError: false });
    const changes = watch(store);
    expect(
      codeOf(() =>
        store.batch(async () => {
          store.addNodes([{ key: 'q' }]);
        }),
      ),
    ).toBe('async-batch');
    expect(store.has('q')).toBe(false);
    expect(changes).toHaveLength(0);
  });

  it('returns the combined snapshot in immutable mode', () => {
    const store = createTreeData({ data: tree, immutable: true });
    const next = store.batch(() => {
      store.addNodes([{ key: 'x' }]);
      store.removeNodes(['b']);
    });
    expect(next && outline(next)).toBe('a(a1,a2),x');
    expect(outline(store.getData())).toBe('a(a1,a2),b');
  });
});
