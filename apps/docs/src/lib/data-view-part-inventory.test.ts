// The part inventory (DATA-A14-F09): names are public, so none may go or change.
// It reads the sources, so it runs with the docs tests, which have the Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PART_NAMES } from '../../../../packages/components/src/components/data-view/themeparts.js';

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
  'facet-date-from', 'facet-date-to', 'facet-range-max', 'group-error',
  'group-more-row', 'group-skeleton',
];

/** Written by code that builds the name, so no template carries it as text. */
const BUILT = [
  'announcer-assertive', 'facet-date-from', 'facet-date-to', 'facet-range-max',
  'facet-range-min', 'group-error', 'group-more-row', 'group-skeleton',
  'state-empty', 'state-end',
];

const HERE = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../packages/components/src/components/data-view',
);

/** Every part name a source file writes as text. */
function getWrittenNames(): Set<string> {
  const found = new Set<string>();
  const files = readdirSync(HERE, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file.endsWith('.ts') && !/\.test\.ts$|__fixtures__/.test(file),
  );
  const patterns = [
    /(?<![\w-])part="([a-z0-9 -]+)"/g,
    /(?<![\w-])part=([a-z][a-z-]+)/g,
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

describe('data-view part inventory', () => {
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
});
