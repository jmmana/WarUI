// The part inventory (DATA-A14-F09): names are public, so none may go or change.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import { PART_NAMES } from './themeparts.js';
import type { WarDataView } from './war-data-view.js';

/** The names of the released inventory. A removal is for a major version. */
const RELEASED = [
  'aggregates', 'announcer-assertive', 'announcer-polite', 'badge',
  'batch-bar', 'batch-cancel', 'batch-count', 'batch-errors', 'batch-save',
  'bulk-action', 'bulk-bar', 'bulk-clear', 'bulk-confirm', 'bulk-more',
  'bulk-progress', 'bulk-summary', 'bulk-undo', 'cell', 'chip', 'chip-remove',
  'chips', 'clear-all', 'confirm-accept', 'confirm-cancel', 'confirm-dialog',
  'confirm-message', 'confirm-title', 'content', 'context-menu',
  'context-menu-title', 'deleted-marker', 'description', 'detail',
  'detail-toggle', 'dirty-highlight', 'dirty-marker', 'drag-badge',
  'drag-handle', 'drag-preview', 'drop-indicator', 'edit-form', 'edit-label',
  'editor', 'editor-backdrop', 'editor-discard', 'editor-error', 'editor-help',
  'editor-input', 'editor-multi', 'empty', 'empty-item', 'error',
  'error-marker', 'facet', 'facet-bar', 'facet-body', 'facet-count',
  'facet-error', 'facet-histogram', 'facet-mode', 'facet-more', 'facet-option',
  'facet-options', 'facet-range-min', 'facet-range-note', 'facet-search',
  'facet-toggle', 'facets', 'fallback', 'file-browse', 'file-drop',
  'file-rejections', 'footer', 'grand-total', 'group', 'group-add',
  'group-checkbox', 'group-chip', 'group-chips', 'group-more', 'group-empty',
  'group-footer', 'group-header', 'group-panel', 'header', 'header-cell',
  'history-bar', 'history-list', 'history-redo', 'history-undo', 'image',
  'index-bar', 'index-letter', 'item-link', 'items', 'lasso', 'lazy-groups',
  'layout-switcher', 'limit-message', 'load-more', 'load-more-end', 'media',
  'pager', 'pager-error', 'pager-status', 'pending-marker', 'placeholder',
  'preset-delete', 'preset-error', 'preset-modified', 'preset-name',
  'preset-save', 'preset-select', 'presets', 'print-notice', 'reorder-live',
  'restore-notice', 'retry', 'row', 'search', 'search-clear', 'search-count',
  'search-hint', 'search-input', 'search-scope', 'select-all-banner',
  'select-all-checkbox', 'selected-indicator', 'selection-checkbox',
  'selection-area', 'selection-summary', 'separator', 'skeleton',
  'skeleton-bar', 'skeleton-row', 'skeletons', 'sort', 'sort-add-level',
  'sort-button', 'sort-direction', 'sort-level', 'sort-level-actions',
  'sort-level-direction', 'sort-level-down', 'sort-level-field',
  'sort-level-hint', 'sort-level-remove', 'sort-level-up', 'sort-levels',
  'sort-list', 'sort-option', 'sort-reset', 'state-empty', 'state-end',
  'state-error', 'state-loading', 'strip-controls', 'subtitle', 'title',
  'toolbar', 'tree-indent', 'tree-loading', 'tree-empty', 'tree-retry',
  'tree-toggle', 'upload-error', 'upload-progress', 'upload-remove',
  'upload-retry', 'virtual-groups', 'zone-menu',
];

/** Written by code that builds the name, so no template carries it as text. */
const BUILT = ['announcer-assertive', 'facet-range-min', 'state-empty', 'state-end'];

const HERE = dirname(fileURLToPath(import.meta.url));

/** Every part name a source file writes as text. */
function getWrittenNames(): Set<string> {
  const found = new Set<string>();
  const files = readdirSync(HERE, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file.endsWith('.ts') && !file.endsWith('.test.ts'),
  );
  const patterns = [
    /part="([a-z0-9 -]+)"/g,
    /part=([a-z][a-z-]+)/g,
    /setAttribute\('part', '([a-z -]+)'/g,
  ];
  for (const file of files) {
    const code = readFileSync(join(HERE, file), 'utf8');
    for (const pattern of patterns)
      for (const [, names] of code.matchAll(pattern))
        for (const name of names!.split(' ')) found.add(name);
  }
  return found;
}

afterEach(() => document.body.replaceChildren());

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, { keyField: 'id', fieldMap: { title: 'name' } }, props);
  document.body.append(view);
  for (let i = 0; i < 4; i++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
  }
  return view;
}

const count = (view: WarDataView, part: string): number =>
  view.shadowRoot!.querySelectorAll(`[part~="${part}"]`).length;
const rows = [{ id: 1, name: 'Fig' }, { id: 2, name: 'Pear' }];
const columns = [{ field: 'id', header: 'Id' }, { field: 'name', header: 'Name' }];

describe('data-view parts', () => {
  it('keeps every released name', () => {
    expect(RELEASED.filter((name) => !PART_NAMES.includes(name))).toEqual([]);
  });

  it('documents exactly the names the code writes', () => {
    const written = getWrittenNames();
    expect([...written].filter((name) => !PART_NAMES.includes(name))).toEqual([]);
    expect(
      PART_NAMES.filter((name) => !written.has(name) && !BUILT.includes(name)),
    ).toEqual([]);
  });

  it('marks the header, rows, cells and checkboxes of a table', async () => {
    const view = await mount({
      data: rows,
      layout: 'table',
      rowColumns: columns,
      selectionMode: 'checkbox',
    });
    expect(count(view, 'header-cell')).toBe(2);
    expect(count(view, 'row')).toBe(2);
    expect(count(view, 'cell')).toBeGreaterThanOrEqual(4);
    expect(count(view, 'selection-checkbox')).toBeGreaterThan(0);
    expect(view.shadowRoot!.querySelector('[part^="war-"]')).toBeNull();
    // Nothing nested has a shadow root of its own, so there is no exportparts.
    expect(
      [...view.shadowRoot!.querySelectorAll('*')].filter((node) =>
        node.localName.startsWith('war-'),
      ),
    ).toEqual([]);
  });

  it('keeps the cell part around a custom renderer', async () => {
    const view = await mount({
      data: rows,
      itemTemplate: (item: { name: string }) => html`<b>${item.name}</b>`,
    });
    expect(view.shadowRoot!.querySelectorAll('[part="cell content"] > b')).toHaveLength(2);
  });

  it('has the pager, the empty state and the skeletons in their states', async () => {
    const paged = await mount({ data: rows, paging: { mode: 'pager', pageSize: 1 } });
    expect(count(paged, 'pager')).toBeGreaterThan(0);
    const empty = await mount({ data: [] });
    expect(count(empty, 'empty')).toBe(1);
    const loading = await mount({
      data: new Promise(() => undefined),
      skeletonTemplate: () => html`<span></span>`,
    });
    expect(count(loading, 'skeletons')).toBe(1);
    expect(count(loading, 'skeleton')).toBeGreaterThan(0);
  });
});
