import { describe, expect, it } from 'vitest';
import {
  DuplicateKeyError,
  TreeData,
  type DataChangeCause,
  type DataChangeEvent,
  type LoadErrorEvent,
  type TreeDataOptions,
} from './lazy-tree.js';

interface Item {
  id: string;
  name: string;
  folder?: boolean;
}

const folder = (id: string): Item => ({ id, name: id, folder: true });
const file = (id: string): Item => ({ id, name: id });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function gate() {
  let resolve!: (items: Item[]) => void;
  const promise = new Promise<Item[]>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

function make(
  data: Record<string, Item[]>,
  overrides: Partial<TreeDataOptions<Item>> = {},
) {
  const calls: string[] = [];
  const tree = new TreeData<Item>({
    getKey: (i) => i.id,
    nodeHasChildren: (i) => i.folder === true,
    loadChildren: async (i) => {
      calls.push(i.id);
      return data[i.id]?.map((c) => ({ ...c })) ?? [];
    },
    ...overrides,
  });
  return { tree, calls };
}

describe('TREE-A01-F16 dataChange event', () => {
  it('reports every cause', async () => {
    const { tree } = make({ a: [file('a1')] });
    const causes: DataChangeCause[] = [];
    tree.on('dataChange', (e) => causes.push(e.cause));
    tree.setSnapshot([folder('a')]);
    tree.add(file('x'));
    let emit: (items: readonly Item[]) => void = () => undefined;
    tree.connect({
      subscribe: (o) => {
        emit = o.next;
      },
    });
    emit([folder('a'), file('x'), file('y')]);
    await tree.expand('a');
    expect(causes).toEqual(['snapshot', 'api', 'observable', 'lazyLoad']);
  });

  it('is JSON-serialisable and lists changed fields', () => {
    const { tree } = make({});
    const events: DataChangeEvent<Item>[] = [];
    tree.on('dataChange', (e) => events.push(e));
    tree.setSnapshot([file('a')]);
    tree.update({ id: 'a', name: 'renamed' });
    const last = events[1];
    expect(last?.cause).toBe('api');
    expect(last?.diff.updated[0]?.changedFields).toEqual(['name']);
    for (const e of events) expect(JSON.parse(JSON.stringify(e))).toEqual(e);
  });

  it('ignores new references with equal content', () => {
    const { tree } = make({});
    const events: unknown[] = [];
    tree.setSnapshot([file('a')]);
    tree.on('dataChange', (e) => events.push(e));
    tree.setSnapshot([file('a')]);
    expect(events).toEqual([]);
  });

  it('fires after the state listeners and honours deferEvents', () => {
    const order: string[] = [];
    const queued: (() => void)[] = [];
    const { tree } = make({}, { deferEvents: (f) => queued.push(f) });
    tree.subscribe(() => order.push('state'));
    tree.on('dataChange', () => order.push('event'));
    tree.setSnapshot([file('a')]);
    expect(order).toEqual(['state']);
    queued.forEach((f) => f());
    expect(order).toEqual(['state', 'event']);
  });

  it('rejects duplicate keys in a snapshot', () => {
    const { tree } = make({});
    expect(() => tree.setSnapshot([file('a'), file('a')])).toThrow(
      DuplicateKeyError,
    );
  });
});

describe('TREE-A01-F17 lazy loading', () => {
  it('passes the item and an AbortSignal to the loader', async () => {
    let received: { id: string; signal: AbortSignal } | undefined;
    const { tree } = make(
      {},
      {
        loadChildren: async (item, { signal }) => {
          received = { id: item.id, signal };
          return [];
        },
      },
    );
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    expect(received?.id).toBe('a');
    expect(received?.signal).toBeInstanceOf(AbortSignal);
  });

  it('shares one request between concurrent expansions', async () => {
    const { tree, calls } = make({ a: [file('a1')] });
    tree.setSnapshot([folder('a')]);
    await Promise.all([tree.expand('a'), tree.expand('a')]);
    expect(calls).toEqual(['a']);
    expect(tree.get('a')?.children?.length).toBe(1);
  });

  it('reports loadingChange with the loaded count', async () => {
    const { tree } = make({ a: [file('a1'), file('a2')] });
    const events: unknown[] = [];
    tree.on('loadingChange', (e) => events.push(e));
    tree.setSnapshot([folder('a')]);
    const pending = tree.expand('a');
    expect(tree.isLoading('a')).toBe(true);
    await pending;
    expect(events).toEqual([
      { key: 'a', loading: true },
      { key: 'a', loading: false, count: 2 },
    ]);
  });

  it('emits loadError with key and error, and retryLoad runs the loader again', async () => {
    let fail = true;
    const { tree } = make(
      {},
      {
        loadChildren: async () => {
          if (fail) throw new Error('boom');
          return [file('a1')];
        },
      },
    );
    const errors: LoadErrorEvent[] = [];
    tree.on('loadError', (e) => errors.push(e));
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    expect(errors[0]?.key).toBe('a');
    expect((errors[0]?.error as Error).message).toBe('boom');
    expect(tree.errorOf('a')).toBeInstanceOf(Error);
    fail = false;
    await tree.retryLoad('a');
    expect(tree.errorOf('a')).toBeUndefined();
    expect(tree.get('a')?.children?.map((c) => c.key)).toEqual(['a1']);
  });

  it('does not call the loader again when cached', async () => {
    const { tree, calls } = make({ a: [file('a1')] });
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    tree.collapse('a');
    await tree.expand('a');
    expect(calls).toEqual(['a']);
  });

  it('loads again after a collapse when the cache is off', async () => {
    const { tree, calls } = make({ a: [file('a1')] }, { cache: false });
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    tree.collapse('a');
    await tree.expand('a');
    expect(calls).toEqual(['a', 'a']);
  });

  it('aborts the load when the node is collapsed', async () => {
    let signal: AbortSignal | undefined;
    const { tree } = make(
      {},
      {
        loadChildren: (_item, context) =>
          new Promise((_resolve, reject) => {
            signal = context.signal;
            context.signal.addEventListener('abort', () =>
              reject(new Error('aborted')),
            );
          }),
      },
    );
    const errors: unknown[] = [];
    tree.on('loadError', (e) => errors.push(e));
    tree.setSnapshot([folder('a')]);
    const pending = tree.expand('a');
    await wait(0);
    tree.collapse('a');
    await pending;
    expect(signal?.aborted).toBe(true);
    expect(tree.isLoading('a')).toBe(false);
    expect(errors).toEqual([]);
  });

  it('discards the result when the node was removed during the load', async () => {
    const g = gate();
    const { tree } = make({}, { loadChildren: () => g.promise });
    const causes: string[] = [];
    tree.on('dataChange', (e) => causes.push(e.cause));
    tree.setSnapshot([folder('a')]);
    const pending = tree.expand('a');
    tree.remove('a');
    g.resolve([file('a1')]);
    await pending;
    expect(tree.get('a1')).toBeUndefined();
    expect(causes).toEqual(['snapshot', 'api']);
  });

  it('handles an empty result', async () => {
    const { tree } = make({ a: [] });
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    expect(tree.get('a')?.children).toEqual([]);
    expect(tree.hasChildren('a')).toBe(false);
  });

  it('skips children whose keys clash and reports them', async () => {
    const { tree } = make({ a: [file('b'), file('a1')] });
    const errors: LoadErrorEvent[] = [];
    tree.on('loadError', (e) => errors.push(e));
    tree.setSnapshot([folder('a'), file('b')]);
    await tree.expand('a');
    expect(tree.get('a')?.children?.map((c) => c.key)).toEqual(['a1']);
    expect(errors[0]?.error).toBeInstanceOf(DuplicateKeyError);
    expect(tree.get('b')?.parentKey).toBeUndefined();
  });
});

describe('TREE-A01-F18 reloadNode', () => {
  it('resolves with the diff of the branch', async () => {
    const data: Record<string, Item[]> = { a: [file('a1'), file('a2')] };
    const { tree } = make(data);
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    data.a = [{ id: 'a2', name: 'renamed' }, file('a3')];
    const diff = await tree.reloadNode('a');
    expect(diff.added.map((e) => e.key)).toEqual(['a3']);
    expect(diff.removed.map((e) => e.key)).toEqual(['a1']);
    expect(diff.updated[0]?.changedFields).toEqual(['name']);
  });

  it('leaves nodes outside the branch untouched', async () => {
    const data: Record<string, Item[]> = { a: [file('a1')], b: [file('b1')] };
    const { tree, calls } = make(data);
    tree.setSnapshot([folder('a'), folder('b')]);
    await tree.expand('a');
    await tree.expand('b');
    const b = tree.get('b');
    const bChildren = b?.children;
    data.a = [file('a2')];
    await tree.reloadNode('a');
    expect(tree.get('b')).toBe(b);
    expect(tree.get('b')?.children).toBe(bChildren);
    expect(calls).toEqual(['a', 'b', 'a']);
  });

  it('keeps expanded descendants that still exist', async () => {
    const data: Record<string, Item[]> = {
      a: [folder('a1')],
      a1: [file('a11')],
    };
    const { tree, calls } = make(data);
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    await tree.expand('a1');
    const a1 = tree.get('a1');
    data.a = [folder('a1'), file('a2')];
    await tree.reloadNode('a');
    expect(tree.get('a1')).toBe(a1);
    expect(tree.isExpanded('a1')).toBe(true);
    expect(tree.get('a11')).toBeDefined();
    expect(calls).toEqual(['a', 'a1', 'a']);
  });

  it('reloads expanded descendants with the recursive option', async () => {
    const data: Record<string, Item[]> = {
      a: [folder('a1')],
      a1: [file('a11')],
    };
    const { tree, calls } = make(data);
    tree.setSnapshot([folder('a')]);
    await tree.expand('a');
    await tree.expand('a1');
    data.a1 = [file('a11'), file('a12')];
    const diff = await tree.reloadNode('a', { recursive: true });
    expect(calls).toEqual(['a', 'a1', 'a', 'a1']);
    expect(diff.added.map((e) => e.key)).toEqual(['a12']);
  });

  it('respects the concurrency limit', async () => {
    const names = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'];
    let active = 0;
    let max = 0;
    const { tree } = make(
      {},
      {
        loadChildren: async (item) => {
          active++;
          max = Math.max(max, active);
          await wait(5);
          active--;
          return item.id === 'r' ? names.map(folder) : [];
        },
      },
    );
    tree.setSnapshot([folder('r')]);
    await tree.expand('r');
    for (const n of names) await tree.expand(n);
    max = 0;
    await tree.reloadNode('r', { recursive: true, concurrency: 2 });
    expect(max).toBe(2);
  });

  it('behaves like a first load for a node that was never loaded', async () => {
    const { tree, calls } = make({ a: [file('a1')] });
    tree.setSnapshot([folder('a')]);
    const diff = await tree.reloadNode('a');
    expect(calls).toEqual(['a']);
    expect(diff.added.map((e) => e.key)).toEqual(['a1']);
  });

  it('resolves with an empty diff when the target is removed during the reload', async () => {
    const g = gate();
    const { tree } = make({}, { loadChildren: () => g.promise });
    tree.setSnapshot([folder('a')]);
    const pending = tree.reloadNode('a');
    tree.remove('a');
    g.resolve([file('a1')]);
    expect(await pending).toEqual({ added: [], removed: [], updated: [] });
    expect(tree.get('a1')).toBeUndefined();
  });
});