import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
const flush = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function server(total = 120) {
  const log: string[] = [];
  const source = {
    getGroups: vi.fn(async (p: { keyPath: string[] }) => {
      log.push(`groups:${p.keyPath.join('/')}`);
      return p.keyPath.length
        ? [{ key: 'warn', count: 3 }]
        : [
            { key: 'api', count: total, aggregates: { errors: 7 } },
            { key: 'db', count: 5, hasChildren: true },
          ];
    }),
    getGroupItems: vi.fn(
      async (
        path: string[],
        p: { offset: number; limit: number; signal: AbortSignal },
      ) => {
        log.push(`items:${path.join('/')}@${p.offset}`);
        const n = Math.max(0, Math.min(p.limit, total - p.offset));
        return Array.from({ length: n }, (_, i) => ({ id: p.offset + i }));
      },
    ),
  };
  return { source, log };
}

describe('WarDataView DATA-A05 lazy groups', () => {
  it('DATA-A05-F18 fetches headers first, then items only for expanded groups, sequentially', async () => {
    const { source, log } = server();
    const element = view();
    element.groupPageSize = 50;
    element.groupDataSource = source;
    await mount(element);
    await flush();
    expect(log).toEqual(['groups:']);
    const [api] = element.getLazyGroups();
    expect(api!.count).toBe(120);
    expect(api!.aggregates.errors).toBe(7);
    element.expandLazyGroup(['api']);
    element.expandLazyGroup(['api']);
    await flush();
    expect(log).toEqual(['groups:', 'items:api@0']);
    element.loadMoreGroup(['api']);
    await flush();
    element.loadMoreGroup(['api']);
    await flush();
    element.loadMoreGroup(['api']);
    await flush();
    expect(log.slice(2)).toEqual(['items:api@50', 'items:api@100']);
    const done = element.getLazyGroups()[0]!;
    expect(done.items).toHaveLength(120);
    expect(done.exhausted).toBe(true);
    expect(done.count).toBe(120);
  });

  it('DATA-A05-F18 loads nested subgroups with a parent key path and aborts on sort change', async () => {
    const { source, log } = server();
    const element = view();
    element.groupDataSource = source;
    await mount(element);
    await flush();
    element.expandLazyGroup(['db']);
    await flush();
    expect(log).toContain('groups:db');
    expect(element.getLazyGroups()[1]!.children[0]!.keyPath).toEqual([
      'db',
      'warn',
    ]);
    const signals: AbortSignal[] = [];
    source.getGroupItems.mockImplementation(
      (_p: string[], params: { signal: AbortSignal }) => {
        signals.push(params.signal);
        return new Promise(() => undefined);
      },
    );
    element.expandLazyGroup(['api']);
    await flush();
    element.sortDescriptors = [{ field: 'x', direction: 'asc' }];
    await element.updateComplete;
    await flush();
    expect(signals[0]!.aborted).toBe(true);
    expect(source.getGroups.mock.calls.length).toBeGreaterThanOrEqual(3);
  });

  it('DATA-A05-F18 adapts to count drift, warns on early empty pages and reports errors', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = view();
    const errors = vi.fn();
    element.addEventListener('war-group-load-error', (e) =>
      errors((e as CustomEvent).detail.keyPath),
    );
    let call = 0;
    element.groupPageSize = 2;
    element.groupDataSource = {
      getGroups: async () => [{ key: 'a', count: 10 }],
      getGroupItems: async () => {
        call++;
        if (call === 1) return { items: [{ id: 1 }, { id: 2 }], total: 4 };
        if (call === 2) return { items: [] };
        throw new Error('boom');
      },
    };
    await mount(element);
    await flush();
    element.expandLazyGroup(['a']);
    await flush();
    expect(element.getLazyGroups()[0]!.count).toBe(4);
    element.loadMoreGroup(['a']);
    await flush();
    expect(warn).toHaveBeenCalled();
    expect(element.getLazyGroups()[0]!.exhausted).toBe(true);
    element.refreshGroup(['a']);
    await flush();
    expect(element.getLazyGroups()[0]!.status).toBe('error');
    expect(errors).toHaveBeenCalledWith(['a']);
  });
});
