import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  TreeModel,
  type TreeConfig,
  type TreeLoadContext,
} from './tree-model.js';

interface Item {
  name: string;
  id?: string;
  kids?: Item[];
  count?: number;
}

const tick = async (): Promise<void> => {
  for (let i = 0; i < 10; i++) await Promise.resolve();
};

function deferred<V>() {
  let resolve!: (value: V) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<V>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const roots = (): Item[] => [
  { name: 'A', id: 'a' },
  { name: 'B', id: 'b' },
];

function make(config: Partial<TreeConfig<Item>>, items: Item[] = roots()) {
  return new TreeModel<Item>(items, {
    children: 'kids',
    label: 'name',
    warn: () => undefined,
    ...config,
  });
}

const labels = (model: TreeModel<Item>): string[] =>
  model.rows().map((r) => r.node.label);

afterEach(() => {
  vi.useRealTimers();
});

describe('TreeModel lazy loading (TREE-A02-F01)', () => {
  it('does not call loadChildren on construction or render', () => {
    let calls = 0;
    const model = make({
      hasChildren: () => true,
      loadChildren: async () => {
        calls++;
        return [];
      },
    });
    model.rows();
    expect(calls).toBe(0);
  });

  it('calls loadChildren once on first expand with item, signal and context', async () => {
    const calls: [Item, AbortSignal, TreeLoadContext<Item>][] = [];
    const model = make({
      hasChildren: () => true,
      loadChildren: async (item, signal, context) => {
        calls.push([item, signal, context]);
        return [{ name: 'a1' }, { name: 'a2' }];
      },
    });
    model.expand('0');
    await tick();
    expect(calls).toHaveLength(1);
    const [item, signal, context] = calls[0] as [
      Item,
      AbortSignal,
      TreeLoadContext<Item>,
    ];
    expect(item.name).toBe('A');
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(context.node.id).toBe('0');
    expect(context.depth).toBe(0);
    expect(context.signal).toBe(signal);
    expect(labels(model)).toEqual(['A', 'a1', 'a2', 'B']);
  });

  it('does not call the loader again when a loaded node is re-expanded', async () => {
    let calls = 0;
    const model = make({
      hasChildren: () => true,
      loadChildren: async () => {
        calls++;
        return [{ name: 'a1' }];
      },
    });
    model.expand('0');
    await tick();
    model.collapse('0');
    model.expand('0');
    await tick();
    expect(calls).toBe(1);
    expect(labels(model)).toEqual(['A', 'a1', 'B']);
  });

  it('accepts a loader that resolves immediately', async () => {
    const model = make({
      hasChildren: () => true,
      loadChildren: () => Promise.resolve([{ name: 'a1' }]),
    });
    model.expand('0');
    await tick();
    expect(labels(model)).toEqual(['A', 'a1', 'B']);
  });

  it('moves to the error state when the loader resolves a non-array', async () => {
    const model = make({
      hasChildren: () => true,
      loadChildren: async () => ({}) as never,
    });
    model.expand('0');
    await tick();
    expect(model.getNodeLoadState('0')).toBe('error');
    const error = model.rows()[0]?.error as Error;
    expect(error.message).toMatch(/array/);
    expect(error.message).toMatch(/"A"/);
  });

  it('stores children but stays collapsed when the load resolves after collapse', async () => {
    const pending = deferred<Item[]>();
    const model = make({
      hasChildren: () => true,
      loadChildren: () => pending.promise,
    });
    model.expand('0');
    model.collapse('0');
    pending.resolve([{ name: 'a1' }]);
    await tick();
    expect(model.isExpanded('0')).toBe(false);
    expect(model.find('0')?.children).toHaveLength(1);
    expect(model.getNodeLoadState('0')).toBe('loaded');
    expect(labels(model)).toEqual(['A', 'B']);
  });

  it('rejects loaded children whose id duplicates an existing id and warns', async () => {
    const warn = vi.fn();
    const model = make({
      hasChildren: () => true,
      getId: (item) => item.id ?? item.name,
      warn,
      loadChildren: async () => [
        { name: 'dup', id: 'b' },
        { name: 'ok', id: 'c' },
        { name: 'ok again', id: 'c' },
      ],
    });
    model.expand('0');
    await tick();
    expect(labels(model)).toEqual(['A', 'ok', 'B']);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

describe('TreeModel children hint (TREE-A02-F02)', () => {
  it('shows no expander and never loads for hasChildren=false', async () => {
    let calls = 0;
    const model = make({
      hasChildren: () => false,
      loadChildren: async () => {
        calls++;
        return [];
      },
    });
    model.expand('0');
    await tick();
    const row = model.rows()[0];
    expect(row?.hasChildren).toBe(false);
    expect(row?.expanded).toBe(false);
    expect(model.isLeaf(model.nodes[0] as never)).toBe(true);
    expect(calls).toBe(0);
  });

  it('shows an expander for hasChildren=true before any load', () => {
    let calls = 0;
    const model = make({
      hasChildren: () => true,
      loadChildren: async () => {
        calls++;
        return [];
      },
    });
    expect(model.rows()[0]?.hasChildren).toBe(true);
    expect(calls).toBe(0);
  });

  it('calls the hasChildren callback with the item data', () => {
    const model = make({ hasChildren: (item) => item.name === 'A' });
    expect(model.rows().map((r) => r.hasChildren)).toEqual([true, false]);
  });

  it('reads the hint from a boolean or count field', () => {
    const model = make(
      { hasChildrenField: 'count' },
      [{ name: 'none', count: 0 }, { name: 'some', count: 3 }],
    );
    expect(model.rows().map((r) => r.hasChildren)).toEqual([false, true]);
  });

  it('applies unknownChildrenMode to undefined hints', () => {
    const items = [{ name: 'x' }];
    const loadChildren = async (): Promise<Item[]> => [];
    const expandable = make(
      {
        hasChildren: () => undefined,
        unknownChildrenMode: 'assume-expandable',
        loadChildren,
      },
      items,
    );
    const leaf = make(
      {
        hasChildren: () => undefined,
        unknownChildrenMode: 'assume-leaf',
        loadChildren,
      },
      items,
    );
    expect(expandable.rows()[0]?.hasChildren).toBe(true);
    expect(leaf.rows()[0]?.hasChildren).toBe(false);
  });

  it('falls back to unknownChildrenMode and warns when the callback throws', () => {
    const warn = vi.fn();
    const model = make({
      hasChildren: () => {
        throw new Error('boom');
      },
      unknownChildrenMode: 'assume-expandable',
      loadChildren: async () => [],
      warn,
    });
    expect(model.rows()[0]?.hasChildren).toBe(true);
    expect(warn).toHaveBeenCalled();
  });

  it('lets inline children win over hasChildren=false and warns', () => {
    const warn = vi.fn();
    const model = make(
      { hasChildren: () => false, warn },
      [{ name: 'P', kids: [{ name: 'c' }] }],
    );
    expect(model.rows()[0]?.hasChildren).toBe(true);
    expect(warn).toHaveBeenCalled();
  });

  it('re-evaluates the hint after a data update', () => {
    const model = make({ hasChildren: (item) => item.count !== 0 });
    expect(model.rows()[0]?.hasChildren).toBe(true);
    model.setItems([{ name: 'A', count: 0 }]);
    expect(model.rows()[0]?.hasChildren).toBe(false);
  });

  it('turns an expandable node into a leaf when it loads no children', async () => {
    const model = make({
      hasChildren: () => true,
      loadChildren: async () => [],
    });
    model.expand('0');
    await tick();
    expect(model.rows()[0]?.hasChildren).toBe(false);
  });
});

describe('TreeModel per-node loading state (TREE-A02-F03)', () => {
  it('reports loading while pending and loaded afterwards', async () => {
    const pending = deferred<Item[]>();
    const model = make({
      hasChildren: () => true,
      loadChildren: () => pending.promise,
    });
    expect(model.getNodeLoadState('0')).toBe('idle');
    model.expand('0');
    expect(model.getNodeLoadState('0')).toBe('loading');
    expect(model.rows()[0]?.loading).toBe(true);
    pending.resolve([{ name: 'a1' }]);
    await tick();
    expect(model.getNodeLoadState('0')).toBe('loaded');
    expect(model.rows()[0]?.loading).toBe(false);
  });

  it('tracks concurrent loads independently', async () => {
    const first = deferred<Item[]>();
    const second = deferred<Item[]>();
    const model = make({
      hasChildren: () => true,
      loadChildren: (item) => (item.name === 'A' ? first.promise : second.promise),
    });
    model.expand('0');
    model.expand('1');
    expect(model.rows().map((r) => r.indicatorVisible)).toEqual([true, true]);
    first.resolve([]);
    await tick();
    expect(model.getNodeLoadState('0')).toBe('loaded');
    expect(model.getNodeLoadState('1')).toBe('loading');
    expect(model.rows().map((r) => r.indicatorVisible)).toEqual([false, true]);
  });

  it('shows the indicator only after loadingDelay and announces', async () => {
    vi.useFakeTimers();
    const pending = deferred<Item[]>();
    const announce = vi.fn();
    const model = make({
      hasChildren: () => true,
      loadingDelay: 200,
      onAnnounce: announce,
      loadChildren: () => pending.promise,
    });
    model.expand('0');
    vi.advanceTimersByTime(199);
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
    expect(announce).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(model.rows()[0]?.indicatorVisible).toBe(true);
    expect(announce).toHaveBeenCalledWith('Loading children of A');
    pending.resolve([{ name: 'a1' }]);
    await tick();
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
    expect(announce).toHaveBeenLastCalledWith('Loaded 1 items');
  });

  it('never shows an indicator when the load finishes before loadingDelay', async () => {
    vi.useFakeTimers();
    const model = make({
      hasChildren: () => true,
      loadingDelay: 200,
      loadChildren: async () => [{ name: 'a1' }],
    });
    model.expand('0');
    await tick();
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(500);
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
  });

  it('removes the indicator when the load fails', async () => {
    const pending = deferred<Item[]>();
    const model = make({
      hasChildren: () => true,
      loadChildren: () => pending.promise,
    });
    model.expand('0');
    pending.reject(new Error('nope'));
    await tick();
    expect(model.getNodeLoadState('0')).toBe('error');
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
    expect(model.rows()[0]?.loading).toBe(false);
  });

  it('removes the indicator when the load is cancelled', async () => {
    const pending = deferred<Item[]>();
    const model = make({
      hasChildren: () => true,
      loadChildren: () => pending.promise,
    });
    model.expand('0');
    model.cancel('0');
    expect(model.getNodeLoadState('0')).toBe('cancelled');
    expect(model.rows()[0]?.indicatorVisible).toBe(false);
    pending.resolve([{ name: 'late' }]);
    await tick();
    expect(model.find('0')?.children).toHaveLength(0);
    expect(model.getNodeLoadState('0')).toBe('cancelled');
  });
});