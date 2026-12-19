import type { ExpansionChangeDetail } from './tree-api-types.js';

/** One documented event: payload, when it fires and whether it can be cancelled. */
export interface TreeEventDoc {
  name: string;
  payload: string;
  source: string;
  timing: 'before' | 'after' | 'during';
  cancellable: boolean;
}

const doc = (
  name: string,
  payload: string,
  source: string,
  timing: TreeEventDoc['timing'],
  cancellable = false,
): TreeEventDoc => ({ name, payload, source, timing, cancellable });


/** The event catalogue: every name, payload, source, timing and cancellability. */
export const TREE_EVENT_CATALOGUE: readonly TreeEventDoc[] = [
  doc('plugin-installed', '{ name, version }', 'api', 'after'),
  doc('plugin-uninstalled', '{ name }', 'api', 'after'),
  doc('plugin-error', '{ plugin, phase, error }', 'api', 'after'),
  doc('column-menu-open', '{ columnId, items }', 'user|keyboard|api', 'after'),
  doc('column-menu-close', '{ columnId }', 'user|keyboard|api', 'after'),
  doc('command-executed', '{ id }', 'user|keyboard|api', 'after'),
  doc(
    'context-menu-open',
    '{ key, columnId, items }',
    'user|keyboard|api',
    'after',
  ),
  doc('context-menu-close', '{ key }', 'user|keyboard|api', 'after'),
  doc(
    'before-row-expand',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'row-expand',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'after',
  ),
  doc(
    'before-row-collapse',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'row-collapse',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'after',
  ),
  doc(
    'expansion-state-change',
    '{ reason, expanded, collapsed }',
    'any',
    'after',
  ),
  doc(
    'selection-changing',
    '{ source, added, removed, cancel() }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'selection-changed',
    '{ source, added, removed }',
    'user|keyboard|api',
    'after',
  ),
  doc('sort-changing', '{ model, source }', 'user|api', 'before', true),
  doc('sort-changed', '{ model, source }', 'user|api', 'after'),
  doc('filter-changing', '{ model, source }', 'user|api', 'before', true),
  doc('filter-changed', '{ model, matches, source }', 'user|api', 'after'),
  doc(
    'before-edit-start',
    '{ id, field, oldValue }',
    'user|api',
    'before',
    true,
  ),
  doc('edit-start', '{ id, field, oldValue }', 'user|api', 'after'),
  doc(
    'before-edit-commit',
    '{ id, field, oldValue, newValue }',
    'user|api',
    'before',
    true,
  ),
  doc('edit-commit', '{ id, field, oldValue, newValue }', 'user|api', 'after'),
  doc('edit-cancel', '{ id, field }', 'user|api', 'after'),
  doc('cell-focus', '{ rowId, colId, source }', 'user|keyboard|api', 'after'),
  doc('row-focus', '{ rowId, source }', 'user|keyboard|api', 'after'),
  doc('column-resize', '{ id, width }', 'user|api', 'during'),
  doc('column-pinned', '{ id, pinned }', 'user|api', 'after'),
  doc('node-moved', '{ id, parentId, index }', 'user|api', 'after'),
  doc('transaction-applied', '{ added, updated, removed }', 'api', 'after'),
  doc('data-bound', '{ count }', 'api', 'after'),
  doc('children-loaded', '{ id, count }', 'api', 'after'),
  doc('children-load-error', '{ id, error }', 'api', 'after'),
  doc('announcement', '{ message, category, politeness }', 'api', 'after'),
  doc('locale-change', '{ previous, next }', 'api', 'after'),
  doc('direction-change', '{ previous, next }', 'api', 'after'),
  doc('theme-change', '{ previous, next, effective }', 'api', 'after'),
  doc('density-change', '{ previous, next }', 'api', 'after'),
  doc('missing-message', '{ key, locale }', 'api', 'after'),
];


export const sourceOf = (s: unknown): ExpansionChangeDetail['source'] =>
  s === 'keyboard' ? 'keyboard' : s === 'api' ? 'api' : 'user';
