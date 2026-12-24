/** DATA-A05 F18 server groups, from the component entry alone. Layout is checked in e2e. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import { handleDelay, handleUntil, createList, getAll, getOne, getRowKeys, getHeadingKeys } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('F18 server groups', () => {
  const server = () => {
    const calls: string[] = [];
    let aborted = 0;
    return {
      calls,
      aborted: () => aborted,
      source: {
        getGroups: ({ keyPath }: { keyPath: string[] }) => {
          calls.push(`groups ${keyPath.join('/')}`);
          return Promise.resolve(
            keyPath.length
              ? [{ key: 'high', count: 2 }]
              : [{ key: 'api', count: 1000000, aggregates: { errors: 12 } }, { key: 'web', count: 3, hasChildren: true }],
          );
        },
        getGroupItems: async (keyPath: string[], params: { offset: number; limit: number; signal: AbortSignal }) => {
          calls.push(`items ${keyPath.join('/')} ${params.offset} ${params.limit}`);
          params.signal.addEventListener('abort', () => aborted++);
          await handleDelay(30);
          return Array.from({ length: Math.min(params.limit, 2) }, (_, i) => ({ id: `${keyPath.join('/')}-${params.offset + i}` }));
        },
      },
    };
  };
  const toggle = (view: WarDataView, at: number) => getAll(view, '[part="group-header"] button')[at]!;

  it('asks for headers only, then pages in order with server counts', async () => {
    const api = server();
    const view = createList({ groupDataSource: api.source, groupPageSize: 2 });
    await handleUntil(() => getHeadingKeys(view).length === 2, 'headers');
    expect(api.calls).toEqual(['groups ']);
    expect(toggle(view, 0).textContent).toContain('(1,000,000)');
    expect(toggle(view, 0).textContent).toContain('errors: 12');
    toggle(view, 0).click();
    await handleUntil(() => getRowKeys(view).length === 2, 'page one');
    const more = getOne(view, '[part="group-more"]');
    more.click();
    more.click();
    await handleUntil(() => getRowKeys(view).length === 4, 'page two');
    expect(api.calls).toEqual(['groups ', 'items api 0 2', 'items api 2 2']);
    expect(toggle(view, 0).textContent).toContain('(1,000,000)');
  });

  it('asks for subgroups under their parent', async () => {
    const api = server();
    const view = createList({ groupDataSource: api.source });
    await handleUntil(() => getHeadingKeys(view).length === 2, 'headers');
    toggle(view, 1).click();
    await handleUntil(() => getHeadingKeys(view).length === 3, 'subgroup');
    expect(api.calls).toContain('groups web');
    view.expandLazyGroup(['web', 'high']);
    await handleUntil(() => getRowKeys(view).length === 2, 'its items');
  });

  it('aborts and asks again when the sort changes', async () => {
    const api = server();
    const view = createList({ groupDataSource: api.source, groupPageSize: 2 });
    await handleUntil(() => getHeadingKeys(view).length === 2, 'headers');
    toggle(view, 0).click();
    await view.updateComplete;
    view.setSort([{ field: 'id', direction: 'desc' }]);
    await handleUntil(() => api.calls.filter((c) => c === 'groups ').length === 2 && getRowKeys(view).length === 2, 'refetched');
    expect(api.aborted()).toBe(1);
  });
});
