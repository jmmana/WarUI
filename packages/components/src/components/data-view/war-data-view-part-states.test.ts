// Every documented part is in the DOM in the state it belongs to (DATA-A14-F09).
// One row per state: how to get there, and the parts that state has.
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { createFrames, createView, emitPointer, getItems } from './lasso-test-fixture.js';
import { memoryPresetStorage } from './presets.js';
import { PART_NAMES } from './themeparts.js';
import type { WarDataView } from './war-data-view.js';

const wait = { timeout: 5000 };

afterEach(() => {
  document.body.replaceChildren();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

const list = (count: number, more: (id: number) => object = () => ({})) =>
  Array.from({ length: count }, (_, id) => ({ id, name: `Item ${id}`, ...more(id) }));

/** A list with these properties, drawn. */
async function mount(props: Record<string, unknown>): Promise<any> {
  // happy-dom cannot read the focus of a second list once the first one took it.
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, { keyField: 'id', fieldMap: { title: 'name' } }, props);
  document.body.append(view);
  for (let i = 0; i < 3; i++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
  }
  return view;
}

const find = (view: any, selector: string): any => view.shadowRoot.querySelector(selector);
const part = (view: any, name: string): any => find(view, `[part~="${name}"]`);
/** Waits for the parts, then says they are there. */
async function has(view: any, names: string): Promise<void> {
  await vi.waitFor(
    () => expect(names.split(' ').filter((name) => !part(view, name))).toEqual([]),
    wait,
  );
}
/** Waits for an element, then answers it. */
async function ready(view: any, selector: string): Promise<any> {
  await vi.waitFor(() => expect(find(view, selector)).not.toBeNull(), wait);
  return find(view, selector);
}
const click = async (view: any, selector: string): Promise<void> =>
  (await ready(view, selector)).click();
const pointer = (target: EventTarget, type: string, x: number, y: number): void => {
  const event = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: type === 'pointerup' ? 0 : 1,
  });
  Object.assign(event, { pointerId: 1, pointerType: 'mouse', isPrimary: true });
  target.dispatchEvent(event);
};
const dropFiles = (view: Element, files: File[]): void => {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.assign(event, { dataTransfer: { types: ['Files'], files, items: [] }, clientX: 0, clientY: 0 });
  view.dispatchEvent(event);
};
const never = () => new Promise<never>(() => undefined);

/** Rows that can be dragged, with the positions happy-dom does not compute. */
async function draggable(props: Record<string, unknown>): Promise<any> {
  const view = await mount({ data: list(6), reorderable: true, ...props });
  await ready(view, '[data-war-row]');
  const rows = [...view.shadowRoot.querySelectorAll('[data-war-row]')] as any[];
  view.shadowRoot.elementsFromPoint = () => [rows[4]];
  for (const row of rows)
    row.getBoundingClientRect = () => ({ top: 0, left: 0, width: 100, height: 100 });
  return view;
}

const STATES: [state: string, parts: string, reach: (parts: string) => Promise<unknown>][] = [
  [
    'a table with its header',
    'header-cell row cell items',
    async (parts) =>
      has(await mount({ data: list(2), layout: 'table', rowColumns: [{ field: 'name' }] }), parts),
  ],
  [
    'items with text, image and badge, under a header, a footer and a toolbar',
    'content title subtitle description image badge header footer toolbar layout-switcher',
    async (parts) =>
      has(
        await mount({
          data: list(1, () => ({ s: 'S', d: 'D', i: 'a.png', b: 'New' })),
          fieldMap: { title: 'name', subtitle: 's', description: 'd', image: 'i', badge: 'b' },
          headerTemplate: () => html`Head`,
          footerTemplate: () => html`Foot`,
          slots: { toolbar: () => html`<button type="button">A</button>` },
          layoutSwitcher: true,
          layoutModes: ['list', 'grid'],
        }),
        parts,
      ),
  ],
  [
    'media that is waiting, and the one that replaces a broken image',
    'media placeholder fallback',
    async (parts) => {
      const view = await mount({
        fieldMap: undefined,
        data: [{ id: 1, image: 'bad.png' }],
        mediaField: 'image',
        mediaLazy: false,
        mediaFallbackSrc: 'fallback.png',
        mediaPlaceholderTemplate: () => html`wait`,
        mediaFallbackTemplate: () => html`AB`,
      });
      await has(view, 'media placeholder');
      (await ready(view, '.media img')).dispatchEvent(new Event('error'));
      await has(view, parts);
    },
  ],
  [
    'an item with nothing to show',
    'empty-item',
    async (parts) => has(await mount({ data: [{ id: 1 }], itemTemplate: () => null, templates: {} }), parts),
  ],
  ['no items', 'empty', async (parts) => has(await mount({ data: [] }), parts)],
  [
    'a horizontal strip',
    'strip-controls',
    async (parts) => {
      // happy-dom computes no width: without one the strip has nowhere to scroll.
      vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(2000);
      await has(await mount({ data: list(20), layout: 'strip', stripItemWidth: 200 }), parts);
    },
  ],
  [
    'separators between items',
    'separator',
    async (parts) =>
      has(await mount({ data: list(3), separatorTemplate: () => html`<hr />` }), parts),
  ],
  [
    'loading for the first time',
    'skeletons skeleton',
    async (parts) =>
      has(await mount({ data: never, skeletonTemplate: () => html`<span></span>` }), parts),
  ],
  [
    'loading with skeleton rows',
    'skeleton-row skeleton-bar',
    async (parts) =>
      has(await mount({ data: never, theme: { loadingAppearance: 'skeleton' } }), parts),
  ],
  [
    'a load that failed',
    'error',
    async (parts) =>
      has(await mount({ data: () => Promise.reject(new Error('boom')) }), parts),
  ],
  [
    'accessibility regions',
    'announcer-polite announcer-assertive selected-indicator',
    async (parts) =>
      has(
        await mount({ data: list(3), selectionMode: 'multiple', selectedKeys: [1], a11y: {} }),
        parts,
      ),
  ],
  [
    'sorting by several levels',
    'sort sort-button sort-direction sort-list sort-option',
    async (parts) => {
      const view = await mount({ data: list(3), sortOptions: [{ field: 'name' }, { field: 'id' }] });
      view.setSort({ field: 'name', direction: 'asc' });
      await click(view, '[part="sort-button"]');
      await has(view, parts);
    },
  ],
  [
    'the sort levels open',
    'sort-levels sort-level sort-level-field sort-level-direction sort-level-up sort-level-down sort-level-remove sort-level-actions sort-add-level sort-level-hint sort-reset',
    async (parts) => {
      const view = await mount({
        data: list(3),
        multiSort: true,
        maxSortLevels: 2,
        sortOptions: [{ field: 'name' }, { field: 'id' }, { field: 'x' }],
      });
      view.setSort([
        { field: 'name', direction: 'asc' },
        { field: 'id', direction: 'desc' },
      ]);
      await click(view, '[part="sort-button"]');
      await has(view, parts);
    },
  ],
  [
    'a search with a scope',
    'search search-input search-hint search-count search-clear search-scope',
    async (parts) => {
      const view = await mount({
        data: list(3),
        searchable: true,
        searchScopeSelector: true,
        searchFields: [{ field: 'name', label: 'Name' }],
      });
      view.setSearch('Item 1');
      await has(view, parts);
    },
  ],
  [
    'filtered by facets',
    'facets facet facet-toggle facet-body facet-options facet-option facet-count facet-search facet-more facet-mode facet-histogram facet-bar facet-range-min facet-range-max facet-error facet-range-note facet-date-from facet-date-to chips chip chip-remove clear-all',
    async (parts) => {
      const view = await mount({
        data: list(8, (id) => ({ brand: `B${id % 4}`, price: id * 10, tags: ['a', 'b'], d: '2026-03-11' })),
        facets: [
          { field: 'brand', type: 'checkbox', searchable: true, limit: 2 },
          { field: 'price', type: 'range', showHistogram: true, bucketCount: 4 },
          { field: 'tags', type: 'tag', allowMatchModeToggle: true, typeahead: true, limit: 1 },
          { id: 'when', field: 'd', type: 'date', timeZone: 'Asia/Tokyo' },
        ],
        showFilterChips: true,
        showClearAll: true,
        now: () => new Date('2026-03-11T12:00:00Z'),
      });
      view.setFacetValue('when', { preset: 'today' });
      await has(view, 'facet-range-note facet-more');
      view.setFacetValue('brand', ['B1']);
      view.setFacetValue('price', { min: 0, max: 100 });
      const min = await ready(view, '[part="facet-range-min"]');
      min.value = '999';
      min.dispatchEvent(new Event('change'));
      await has(view, parts);
    },
  ],
  [
    'a saved preset that was changed, being saved under a name',
    'presets preset-select preset-save preset-modified preset-delete preset-name',
    async (parts) => {
      const view = await mount({
        data: list(2),
        searchable: true,
        presetStorage: memoryPresetStorage(),
        presetScope: ['search'],
        presets: [{ id: 'own', name: 'Own', state: { search: 'Item' } }],
        defaultPresetId: 'own',
      });
      await ready(view, '[part="preset-select"]');
      await view.savePreset('Mine');
      view.setSearch('x');
      await has(view, 'preset-modified preset-delete');
      await click(view, '[part="preset-save"]');
      await ready(view, '[part="preset-name"]');
      expect(['presets', 'preset-select', 'preset-modified', 'preset-delete', 'preset-name'].filter((name) => !part(view, name))).toEqual([]);
      // The save button gives its place to the name field while saving.
      view.presetSaving = false;
      await has(view, parts.replace(' preset-name', ''));
    },
  ],
  [
    'presets that could not be read',
    'preset-error',
    async (parts) => {
      const view = await mount({
        data: list(2),
        presetStorage: { read: () => Promise.reject(new Error('down')), write: () => Promise.reject(new Error('down')) },
        presets: [],
      });
      await view.savePreset?.('Mine')?.catch?.(() => undefined);
      await has(view, parts);
    },
  ],
  [
    'selection by checkbox across pages, with bulk actions',
    'selection-area selection-summary selection-checkbox select-all-checkbox select-all-banner bulk-bar bulk-action bulk-more bulk-clear bulk-confirm item-link',
    async (parts) => {
      const view = await mount({
        data: list(30),
        paging: { pageSize: 10 },
        selectionMode: 'checkbox',
        itemTemplate: (item: any, _: number, context: any) => html`${item.name} ${context.selected}`,
        selectionOptions: {
          totalCount: 100,
          itemHref: (_: unknown, key: number) => `#${key}`,
          bulkActions: [
            { id: 'a', label: 'Assign' },
            { id: 'b', label: 'Close' },
            { id: 'd', label: 'Delete', destructive: true },
          ],
          overflowAfter: 2,
        },
      });
      view.toggleSelectAll();
      await click(view, '[part="bulk-more"] button, button[part="bulk-more"]');
      await view.updateComplete;
      const destructive = [...view.shadowRoot.querySelectorAll('button')].find((b: any) => b.textContent.trim() === 'Delete') as any;
      destructive?.click();
      await has(view, parts);
    },
  ],
  [
    'a bulk action running and then undoable',
    'bulk-progress bulk-summary bulk-undo',
    async (parts) => {
      let release: (result: unknown) => void = () => undefined;
      const view = await mount({
        data: list(5),
        selectionMode: 'checkbox',
        selectionOptions: {
          defaultSelectedKeys: [1, 2],
          bulkActions: [{ id: 'x', label: 'Archive', doneLabel: 'archived' }],
          undoable: true,
          onUndo: () => undefined,
          onBulkAction: () => new Promise((resolve) => (release = resolve)),
        },
      });
      await click(view, '[part~="bulk-action"]');
      await has(view, 'bulk-progress');
      release({ failed: [] });
      await has(view, parts.replace('bulk-progress ', ''));
    },
  ],
  [
    'the context menu open',
    'context-menu context-menu-title',
    async (parts) => {
      const view = await mount({
        data: list(3),
        selectionMode: 'multiple',
        selectionOptions: { contextMenuItems: [{ id: 'move', label: 'Move' }] },
      });
      (await ready(view, '[data-war-row]')).dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'a selection over its limit, and one restored',
    'limit-message restore-notice',
    async () => {
      const options = { selectionPersistence: 'session', persistenceKey: 'parts', maxSelection: 1 };
      const limited = await mount({ data: list(3), selectionMode: 'checkbox', selectionOptions: options });
      limited.applySelection(0, {}, 'checkbox');
      limited.applySelection(1, {}, 'checkbox');
      await has(limited, 'limit-message');
      window.sessionStorage.setItem('parts', '{"m":"i","k":["n1",99]}');
      await has(await mount({ data: list(3), selectionMode: 'multiple', selectionOptions: options }), 'restore-notice');
    },
  ],
  [
    'a lasso drag',
    'lasso',
    async (parts) => {
      const flush = createFrames();
      const view = createView();
      await view.updateComplete;
      await view.updateComplete;
      await vi.waitFor(() => {
        emitPointer(getItems(view), 'pointerdown', 150, 1);
        emitPointer(window, 'pointermove', 50, 60);
        flush();
        expect(part(view, parts)).not.toBeNull();
      }, wait);
      emitPointer(window, 'pointerup', 50, 60);
      vi.unstubAllGlobals();
    },
  ],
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
  [
    'a confirmation before deleting',
    'confirm-dialog confirm-title confirm-message confirm-cancel confirm-accept',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { confirmDelete: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'a soft delete',
    'deleted-marker',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { softDelete: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'batch editing with a change that does not save',
    'batch-bar batch-count batch-save batch-cancel batch-errors editor editor-input editor-help dirty-marker dirty-highlight',
    async (parts) => {
      const view = await mount({
        data: list(3),
        editing: {
          editableFields: ['name'],
          fieldHelp: { name: 'Up to 20 letters' },
          dirtyIndicator: 'highlight',
          batchEdit: true,
          batchSave: () => Promise.reject(new Error('down')),
        },
      });
      await ready(view, '[data-war-row]');
      view.beginEdit(1, 'name');
      const input = await ready(view, '[part="editor-input"]');
      await has(view, 'editor editor-input editor-help');
      input.value = 'Changed';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      view.commitEdit();
      await view.saveChanges();
      await has(view, parts.replace('editor editor-input editor-help ', ''));
    },
  ],
  [
    'a popup form with a change, then asking to discard',
    'edit-form edit-label editor-backdrop editor-discard',
    async () => {
      const view = await mount({
        data: list(3),
        editing: {
          editableFields: ['name'],
          editMode: 'popup',
          confirmDiscard: true,
        },
      });
      await ready(view, '[data-war-row]');
      view.openEditor(1);
      const input = await ready(view, '[part="edit-form"] input');
      input.value = 'no';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await has(view, 'edit-form edit-label editor-backdrop');
      await click(view, '[data-cancel]');
      await has(view, 'editor-discard');
    },
  ],
  [
    'a cell editor that rejects a value',
    'editor-error',
    async (parts) => {
      const view = await mount({
        data: list(3),
        editing: { editableFields: ['name'], validators: { name: { validate: () => 'Not that' } } },
      });
      await ready(view, '[data-war-row]');
      view.beginEdit(1, 'name');
      const input = await ready(view, '[part="editor-input"]');
      input.value = 'no';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      view.commitEdit();
      await has(view, parts);
    },
  ],
  [
    'a form asked to edit several items',
    'editor-multi',
    async (parts) => {
      const view = await mount({ data: list(3), selectedKeys: [1, 2], editing: { editableFields: ['name'], editMode: 'form' } });
      await ready(view, '[data-war-row]');
      view.openEditor(1);
      await has(view, parts);
    },
  ],
  [
    'history of edits',
    'history-bar history-undo history-redo history-list',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { undoRedo: true, historyPanel: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'a save that is running, then failed',
    'pending-marker error-marker retry',
    async () => {
      let fail: (error: Error) => void = () => undefined;
      const view = await mount({
        optimistic: true,
        dataProvider: {
          load: async () => ({ items: list(3) }),
          update: () => new Promise((_, reject) => (fail = reject)),
        },
        editing: { editableFields: ['name'] },
      });
      await ready(view, '[data-war-row]');
      const saving = view.updateItems({ id: 1, name: 'New' }, true);
      await has(view, 'pending-marker');
      fail(Object.assign(new Error('nope'), { status: 500 }));
      await saving;
      await has(view, 'error-marker retry');
    },
  ],
  [
    'rows being dragged',
    'drag-handle drag-preview drag-badge drop-indicator',
    async (parts) => {
      const view = await draggable({ reorderOptions: { dragHandle: 'item' }, selectedKeys: [1, 2], selectionMode: 'multiple' });
      await has(await draggable({}), 'drag-handle');
      const row = view.shadowRoot.querySelectorAll('[data-war-row]')[1];
      pointer(row, 'pointerdown', 0, 0);
      pointer(row, 'pointermove', 0, 90);
      await has(view, parts.replace('drag-handle ', ''));
      pointer(row, 'pointerup', 0, 90);
    },
  ],
  [
    'a row picked up with the keyboard',
    'reorder-live',
    async (parts) => {
      const view = await mount({ data: list(3), reorderable: true });
      (await ready(view, '[data-key="1"]')).dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true, composed: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'the menu of drop zones',
    'zone-menu',
    async (parts) => {
      const zone = document.createElement('div');
      document.body.append(zone);
      const view = await mount({
        data: list(3),
        reorderable: true,
        reorderOptions: { externalDropTargets: [{ id: 'archive', element: zone }] },
      });
      (await ready(view, '[data-key="1"]')).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true, composed: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'files dropped, one rejected and one that does not upload',
    'file-drop file-browse file-rejections upload-progress upload-error upload-retry upload-remove',
    async (parts) => {
      let fail: (error: Error) => void = () => undefined;
      const view = await mount({
        data: list(1),
        editing: {
          fileDrop: {
            acceptFileTypes: ['image/*'],
            uploadHandler: () => new Promise((_, reject) => (fail = reject)),
          },
        },
      });
      await ready(view, '[part~="file-browse"]');
      dropFiles(view, [
        new File(['x'], 'a.png', { type: 'image/png' }),
        new File(['x'], 'b.txt', { type: 'text/plain' }),
      ]);
      await has(view, 'file-rejections upload-progress');
      fail(new Error('boom'));
      await has(view, 'file-drop file-browse upload-error upload-retry upload-remove');
      expect(parts).toContain('upload-progress');
    },
  ],
  [
    'printing more rows than the limit',
    'print-notice',
    async (parts) => {
      const view = await mount({ data: list(5), theme: { printRowLimit: 2 } });
      let seen = false;
      const before = window.print;
      (window as any).print = () => {
        seen = !!part(view, parts);
      };
      await vi.waitFor(() => {
        view.print();
        window.dispatchEvent(new Event('afterprint'));
        expect(seen).toBe(true);
      }, wait);
      (window as any).print = before;
    },
  ],
];

describe('data-view parts by state', () => {
  it('has a state for every documented part', () => {
    const listed = new Set(STATES.flatMap(([, parts]) => parts.split(' ')));
    expect(PART_NAMES.filter((name) => !listed.has(name))).toEqual([]);
    expect([...listed].filter((name) => !PART_NAMES.includes(name))).toEqual([]);
  });

  it.each(STATES)('%s', async (_, parts, reach) => {
    await reach(parts);
    // Nothing in the list carries a name the reference does not have.
    const written = [...document.querySelectorAll('war-data-view')].flatMap((view) =>
      [...view.shadowRoot!.querySelectorAll('[part]')].flatMap((node) =>
        node.getAttribute('part')!.split(' '),
      ),
    );
    expect(written.filter((name) => !PART_NAMES.includes(name))).toEqual([]);
  }, 15_000);
});
