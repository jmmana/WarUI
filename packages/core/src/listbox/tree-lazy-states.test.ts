import { describe, expect, it, vi } from 'vitest';
import { TreeModel, type TreeConfig, type TreeRow } from './tree-model.js';
import {
  renderStateTemplate,
  retryLabel,
  skeletonRowCount,
  skeletonRowsFor,
} from './tree-templates.js';

interface Item {
  name: string;
  folder?: boolean;
}

const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

function deferred<V>() {
  let resolve!: (value: V) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<V>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function make(
  loadChildren: TreeConfig<Item>['loadChildren'],
  extra: Partial<TreeConfig<Item>> = {},
): TreeModel<Item> {
  return new TreeModel<Item>(
    [
      { name: 'a', folder: true },
      { name: 'b', folder: true },
    ],
    {
      children: () => undefined,
      label: 'name',
      hasLazyChildren: (item) => item.folder === true,
      ...(loadChildren ? { loadChildren } : {}),
      ...extra,
    },
  );
}

function rowOf(model: TreeModel<Item>, id: string): TreeRow<Item> {
  const row = model.rows().find((r) => r.node.id === id);
  if (!row) throw new Error(`No row ${id}`);
  return row;
}

describe('empty result handling', () => {
  it('turns the node into a leaf in become-leaf mode and reports count 0', async () => {
    const onChildrenLoaded = vi.fn();
    const model = make(async () => [], { onChildrenLoaded });
    model.expand('0');
    await flush();
    const row = rowOf(model, '0');
    expect(row.hasChildren).toBe(false);
    expect(row.expanded).toBe(false);
    expect(row.showEmptyRow).toBe(false);
    expect(model.getNodeLoadState('0')).toBe('empty');
    expect(onChildrenLoaded).toHaveBeenCalledTimes(1);
    expect(onChildrenLoaded.mock.calls[0]?.[0]).toMatchObject({ count: 0 });
  });

  it('keeps the node expanded with a non-item empty row in show-empty-row mode', async () => {
    const model = make(async () => [], {
      emptyChildrenBehavior: 'show-empty-row',
      emptyText: 'This folder is empty',
    });
    model.expand('0');
    await flush();
    const row = rowOf(model, '0');
    expect(row.hasChildren).toBe(true);
    expect(row.expanded).toBe(true);
    expect(row.showEmptyRow).toBe(true);
    expect(model.emptyText).toBe('This folder is empty');
    // The empty row is not a tree item: only the two real nodes are listed.
    expect(model.rows().map((r) => r.node.id)).toEqual(['0', '1']);
  });

  it('treats null and undefined like an empty array, without an error', async () => {
    const onLoadError = vi.fn();
    const onChildrenLoaded = vi.fn();
    const loader = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(undefined);
    const model = make(loader, { onLoadError, onChildrenLoaded });
    model.expand('0');
    model.expand('1');
    await flush();
    expect(model.getNodeLoadState('0')).toBe('empty');
    expect(model.getNodeLoadState('1')).toBe('empty');
    expect(onLoadError).not.toHaveBeenCalled();
    expect(onChildrenLoaded).toHaveBeenCalledTimes(2);
    expect(rowOf(model, '0').error).toBeUndefined();
  });
});

describe('per-node error state and retry', () => {
  it('sets the error state and fires loadError for that node only', async () => {
    const error = new Error('503');
    const onLoadError = vi.fn();
    const loader = vi
      .fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValue([{ name: 'child' }]);
    const model = make(loader, { onLoadError });
    model.expand('0');
    model.expand('1');
    await flush();
    expect(model.getNodeLoadState('0')).toBe('error');
    expect(model.getNodeLoadState('1')).toBe('loaded');
    expect(onLoadError).toHaveBeenCalledTimes(1);
    const detail = onLoadError.mock.calls[0]?.[0] as {
      node: { id: string };
      error: unknown;
    };
    expect(detail.node.id).toBe('0');
    expect(detail.error).toBe(error);
    expect(rowOf(model, '0').errorMessage).toBe('503');
  });

  it('retryNode loads only the failed node and clears the error', async () => {
    const calls: string[] = [];
    let failA = true;
    const model = make(async (item) => {
      calls.push(item.name);
      if (item.name === 'a' && failA) {
        failA = false;
        throw new Error('boom');
      }
      return [{ name: `${item.name}1` }];
    });
    model.expand('0');
    model.expand('1');
    await flush();
    expect(calls).toEqual(['a', 'b']);
    await model.retryNode('0');
    expect(calls).toEqual(['a', 'b', 'a']);
    expect(model.getNodeLoadState('0')).toBe('loaded');
    expect(model.errorMessageOf('0')).toBeUndefined();
    expect(rowOf(model, '0').errorMessage).toBeUndefined();
    expect(rowOf(model, '0').error).toBeUndefined();
  });

  it('ignores retry for a node that is loading or has no error', async () => {
    const pending = deferred<Item[]>();
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockReturnValueOnce(pending.promise);
    const model = make(loader);
    await model.retryNode('0');
    expect(loader).not.toHaveBeenCalled();
    model.expand('0');
    await flush();
    void model.retryNode('0');
    void model.retryNode('0');
    expect(loader).toHaveBeenCalledTimes(2);
    pending.resolve([]);
    await flush();
    expect(model.getNodeLoadState('0')).toBe('empty');
  });

  it('shows a generic message for a non-Error rejection', async () => {
    const model = make(() => Promise.reject('nope'));
    model.expand('0');
    await flush();
    expect(model.getNodeLoadState('0')).toBe('error');
    expect(model.errorMessageOf('0')).toBe("Couldn't load contents");
  });

  it('treats a synchronous throw like a rejection', async () => {
    const model = make(() => {
      throw new Error('sync');
    });
    model.expand('0');
    await flush();
    expect(model.getNodeLoadState('0')).toBe('error');
    expect(model.errorMessageOf('0')).toBe('sync');
  });

  it('uses the errorMessage mapper and falls back when it throws', async () => {
    const failing = () => Promise.reject(new Error('raw'));
    const friendly = make(failing, { errorMessage: () => 'Friendly' });
    friendly.expand('0');
    await flush();
    expect(friendly.errorMessageOf('0')).toBe('Friendly');

    const broken = make(failing, {
      errorMessage: () => {
        throw new Error('mapper');
      },
    });
    broken.expand('0');
    await flush();
    expect(broken.errorMessageOf('0')).toBe("Couldn't load contents");
  });
});

describe('state templates', () => {
  it('provides node, depth, error, retry and cancel', async () => {
    let signal: AbortSignal | undefined;
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockImplementationOnce((_item: Item, s: AbortSignal) => {
        signal = s;
        return new Promise(() => undefined);
      })
      .mockResolvedValue([{ name: 'c' }]);
    const model = make(loader);
    model.expand('0');
    await flush();
    const context = model.stateContext('0');
    expect(context?.node.id).toBe('0');
    expect(context?.depth).toBe(0);
    expect(context?.error).toBeInstanceOf(Error);
    context?.retry();
    expect(model.getNodeLoadState('0')).toBe('loading');
    expect(model.stateContext('0')?.error).toBeUndefined();
    expect(signal?.aborted).toBe(false);
    context?.cancel();
    expect(signal?.aborted).toBe(true);
    expect(model.isExpanded('0')).toBe(false);
  });

  it('retry from the context has the same effect as retryNode', async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockResolvedValue([{ name: 'c' }]);
    const model = make(loader);
    model.expand('0');
    await flush();
    model.stateContext('0')?.retry();
    await flush();
    expect(model.getNodeLoadState('0')).toBe('loaded');
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('falls back to the default template and warns when a template throws', async () => {
    const model = make(async () => []);
    model.expand('0');
    await flush();
    const context = model.stateContext('0');
    if (!context) throw new Error('missing context');
    const warn = vi.fn();
    const out = renderStateTemplate(
      'empty',
      () => {
        throw new Error('bad template');
      },
      context,
      () => 'default',
      warn,
    );
    expect(out).toBe('default');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(renderStateTemplate('empty', () => 'custom', context, () => 'default', warn)).toBe('custom');
    expect(renderStateTemplate('empty', undefined, context, () => 'default', warn)).toBe('default');
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('describes skeleton rows as hidden, unfocusable and one level deeper', async () => {
    const model = make(() => new Promise(() => undefined));
    const context = model.stateContext('1');
    if (!context) throw new Error('missing context');
    const rows = skeletonRowsFor(context, 4);
    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(row.hidden).toBe(true);
      expect(row.focusable).toBe(false);
      expect(row.depth).toBe(1);
    }
  });

  it('clamps skeletonRowCount to 1-5 and labels the retry control', () => {
    expect(skeletonRowCount(0)).toBe(1);
    expect(skeletonRowCount(99)).toBe(5);
    expect(skeletonRowCount(Number.NaN)).toBe(3);
    expect(skeletonRowCount('2')).toBe(3);
    expect(retryLabel({ label: 'Documents' })).toBe('Retry loading Documents');
  });
});
