/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// The parts of groups, trees, panels and pages (DATA-A14-F09).
import { html } from 'lit';
import { list, mount, part, has, ready, click, never, type PartState } from './part-states.js';

export const GROUPING_STATES: PartState[] = [
  [
    'groups chosen in the panel, with totals, an index and group selection',
    'group group-header group-footer grand-total group-panel group-chips group-add group-chip group-checkbox index-bar index-letter',
    async (parts) =>
      has(
        await mount({
          data: list(4, (id) => ({ k: id % 2 ? 'b' : 'a' })),
          groupBy: 'k',
          selectionMode: 'multiple',
          groupOptions: {
            groupPanel: true,
            groupableFields: [{ field: 'k' }, { field: 'name' }],
            groupSelectable: true,
            indexBar: true,
            groupAggregates: [{ id: 'n', fn: 'count' }],
            groupSummaryPosition: 'both',
            grandTotal: true,
          },
        }),
        parts,
      ),
  ],
  [
    'a predefined group with nothing in it',
    'group-empty',
    async (parts) =>
      has(
        await mount({
          data: list(2, () => ({ k: 'a' })),
          groupBy: 'k',
          groupOptions: { groupKeys: ['a', 'z'], showEmptyGroups: true, emptyGroupMessage: 'Nothing here' },
        }),
        parts,
      ),
  ],
  [
    'groups fetched as they open',
    'lazy-groups group-more group-more-row',
    async (parts) => {
      const view = await mount({
        groupPageSize: 2,
        groupDataSource: {
          getGroups: async () => [{ key: 'api', count: 9, aggregates: { errors: 7 } }],
          getGroupItems: async () => list(2),
        },
      });
      await ready(view, '[part~="lazy-groups"]');
      view.expandLazyGroup(['api']);
      await has(view, parts);
    },
  ],
  [
    'groups being fetched, then failed',
    'group-skeleton group-error',
    async () => {
      let fail: (error: Error) => void = () => undefined;
      const view = await mount({
        groupDataSource: {
          getGroups: () => new Promise((_, reject) => (fail = reject)),
          getGroupItems: async () => [],
        },
      });
      await has(view, 'group-skeleton');
      fail(new Error('down'));
      await has(view, 'group-error');
    },
  ],
  [
    'groups made by the server, with their totals',
    'aggregates',
    async (parts) =>
      has(
        await mount({
          remoteOperations: { grouping: true },
          groupDescriptors: [{ field: 'k' }],
          dataProvider: { load: async () => [{ groupKey: 'high', count: 2, aggregates: { sum: 10 } }] },
        }),
        parts,
      ),
  ],
  [
    'many grouped rows, virtualized',
    'virtual-groups',
    async (parts) =>
      has(
        await mount({
          data: list(500, (id) => ({ k: `k${id % 4}` })),
          groupBy: 'k',
          virtualize: { estimatedRowHeight: 10 },
        }),
        parts,
      ),
  ],
  [
    'a tree',
    'tree-indent tree-toggle',
    async (parts) => {
      const view = await mount({
        data: [{ id: 1, parent: null, name: 'root' }, { id: 2, parent: 1, name: 'child' }],
        treeData: { idField: 'id', parentIdField: 'parent' },
      });
      view.expandItem(1);
      await has(view, parts);
    },
  ],
  [
    'tree children loading, then none',
    'tree-loading tree-empty',
    async () => {
      let resolve: (items: object[]) => void = () => undefined;
      const view = await mount({
        data: [{ id: 1, parent: null, lazy: true }],
        treeData: {
          idField: 'id',
          parentIdField: 'parent',
          hasChildrenField: 'lazy',
          loadChildren: () => new Promise((done) => (resolve = done)),
        },
      });
      view.expandItem(1);
      await has(view, 'tree-loading');
      resolve([]);
      await has(view, 'tree-empty');
    },
  ],
  [
    'tree children that failed',
    'tree-retry',
    async (parts) => {
      const view = await mount({
        data: [{ id: 1, parent: null, lazy: true }],
        treeData: {
          idField: 'id',
          parentIdField: 'parent',
          hasChildrenField: 'lazy',
          loadChildren: () => Promise.reject(new Error('down')),
        },
      });
      view.expandItem(1);
      await has(view, parts);
    },
  ],
  [
    'a detail panel open',
    'detail-toggle detail',
    async (parts) => {
      const view = await mount({ data: list(2), detail: { template: () => html`more` } });
      await click(view, '[part="detail-toggle"]');
      await has(view, parts);
    },
  ],
  [
    'numbered pages',
    'pager pager-status',
    async (parts) => has(await mount({ data: list(30), paging: { pageSize: 10 } }), parts),
  ],
  [
    'a page that failed',
    'pager-error',
    async (parts) =>
      has(await mount({ paging: { pageSize: 10, load: () => Promise.reject(new Error('down')) } }), parts),
  ],
  [
    'more to load, then all loaded',
    'load-more load-more-end',
    async () => {
      const view = await mount({
        paging: {
          mode: 'loadMore',
          batchSize: 2,
          load: async ({ offset = 0 }) => ({ total: 4, items: list(4).slice(offset, offset + 2) }),
        },
      });
      await has(view, 'load-more');
      (part(view, 'load-more').querySelector('button') ?? part(view, 'load-more')).click();
      await has(view, 'load-more-end');
    },
  ],
  [
    'the states of a paged load: waiting, failed, nothing and the end',
    'state-loading state-error state-empty state-end',
    async () => {
      const paged = (load: () => Promise<unknown>) =>
        mount({ paging: { mode: 'loadMore', batchSize: 2, autoRetry: { attempts: 0 }, load } });
      await has(await paged(never), 'state-loading');
      await has(await paged(() => Promise.reject(new Error('down'))), 'state-error');
      await has(await paged(async () => ({ items: [], total: 0 })), 'state-empty');
      await has(
        await mount({
          paging: {
            mode: 'loadMore',
            batchSize: 2,
            autoRetry: { attempts: 1, backoff: [1] },
            load: async () => ({ total: 2, items: list(2) }),
          },
        }),
        'state-end',
      );
    },
  ],
];
