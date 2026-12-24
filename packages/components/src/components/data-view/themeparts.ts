import { layerCss } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

interface PartHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

/** Stable, semver-covered part names. Renames only happen in major versions. */
export const PART_NAMES: readonly string[] = [
  'aggregates',
  'announcer-assertive',
  'announcer-polite',
  'badge',
  'batch-bar',
  'batch-cancel',
  'batch-count',
  'batch-errors',
  'batch-save',
  'bulk-action',
  'bulk-bar',
  'bulk-clear',
  'bulk-confirm',
  'bulk-more',
  'bulk-progress',
  'bulk-summary',
  'bulk-undo',
  'cell',
  'chip',
  'chip-remove',
  'chips',
  'clear-all',
  'confirm-accept',
  'confirm-cancel',
  'confirm-dialog',
  'confirm-message',
  'confirm-title',
  'content',
  'context-menu',
  'context-menu-title',
  'deleted-marker',
  'description',
  'detail',
  'detail-toggle',
  'dirty-highlight',
  'dirty-marker',
  'drag-badge',
  'drag-handle',
  'drag-preview',
  'drop-indicator',
  'edit-form',
  'edit-label',
  'editor',
  'editor-backdrop',
  'editor-discard',
  'editor-error',
  'editor-help',
  'editor-input',
  'editor-multi',
  'empty',
  'empty-item',
  'error',
  'error-marker',
  'facet',
  'facet-bar',
  'facet-body',
  'facet-count',
  'facet-date-from',
  'facet-date-to',
  'facet-error',
  'facet-histogram',
  'facet-mode',
  'facet-more',
  'facet-option',
  'facet-range-max',
  'facet-options',
  'facet-range-min',
  'facet-range-note',
  'facet-search',
  'facet-toggle',
  'facets',
  'fallback',
  'file-browse',
  'file-drop',
  'file-rejections',
  'footer',
  'grand-total',
  'group',
  'group-add',
  'group-checkbox',
  'group-chip',
  'group-chips',
  'group-more',
  'group-more-row',
  'group-empty',
  'group-error',
  'group-footer',
  'group-header',
  'group-panel',
  'group-skeleton',
  'header',
  'header-cell',
  'history-bar',
  'history-list',
  'history-redo',
  'history-undo',
  'image',
  'index-bar',
  'index-letter',
  'item-link',
  'items',
  'lasso',
  'lazy-groups',
  'layout-switcher',
  'limit-message',
  'load-more',
  'load-more-end',
  'media',
  'pager',
  'pager-error',
  'pager-status',
  'pending-marker',
  'placeholder',
  'preset-delete',
  'preset-error',
  'preset-modified',
  'preset-name',
  'preset-save',
  'preset-select',
  'presets',
  'print-notice',
  'reorder-live',
  'restore-notice',
  'retry',
  'row',
  'search',
  'search-clear',
  'search-count',
  'search-hint',
  'search-input',
  'search-scope',
  'select-all-banner',
  'select-all-checkbox',
  'selected-indicator',
  'selection-checkbox',
  'selection-area',
  'selection-summary',
  'separator',
  'skeleton',
  'skeleton-bar',
  'skeleton-row',
  'skeletons',
  'sort',
  'sort-add-level',
  'sort-button',
  'sort-direction',
  'sort-level',
  'sort-level-actions',
  'sort-level-direction',
  'sort-level-down',
  'sort-level-field',
  'sort-level-hint',
  'sort-level-remove',
  'sort-level-up',
  'sort-levels',
  'sort-list',
  'sort-option',
  'sort-reset',
  'state-empty',
  'state-end',
  'state-error',
  'state-loading',
  'strip-controls',
  'subtitle',
  'title',
  'toolbar',
  'tree-indent',
  'tree-loading',
  'tree-empty',
  'tree-retry',
  'tree-toggle',
  'upload-error',
  'upload-progress',
  'upload-remove',
  'upload-retry',
  'virtual-groups',
  'zone-menu',
];

const PARENTS: Record<string, string> = {
  row: 'items',
  cell: 'row',
  'header-cell': 'root',
  content: 'row',
  'sort-button': 'toolbar',
  'search-input': 'search',
  'group-header': 'group',
  'pager-status': 'pager',
};
const STATES: Record<string, string> = {
  row: 'data-selected, data-disabled, aria-selected',
  group: 'aria-expanded',
  pager: 'data-loading',
};

/** Part reference rows: part, parent part, states and a ::part() example. */
export function partReference(): {
  part: string;
  parent: string;
  states: string;
  example: string;
}[] {
  return PART_NAMES.map((part) => ({
    part,
    parent: PARENTS[part] ?? 'root',
    states: STATES[part] ?? '',
    example: `war-data-view::part(${part}) { }`,
  }));
}

const applied = new WeakMap<HTMLElement, Map<Element, string[]>>();

/** Adds data-part, partClassNames classes and scoped partStyles. */
export function syncParts(host: PartHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  for (const row of root.querySelectorAll('[data-war-row]:not([part])'))
    row.setAttribute('part', 'row');
  for (const cell of root.querySelectorAll("[role='gridcell']:not([part])"))
    cell.setAttribute('part', 'cell');
  const names = host.theme?.partClassNames;
  const memory = applied.get(host) ?? new Map<Element, string[]>();
  applied.set(host, memory);
  for (const element of root.querySelectorAll('[part]')) {
    const part = (element.getAttribute('part') ?? '').split(/\s+/)[0] ?? '';
    if (element.getAttribute('data-part') !== part)
      element.setAttribute('data-part', part);
    const before = memory.get(element) ?? [];
    const wanted = [
      ...new Set((names?.[part] ?? '').split(/\s+/).filter(Boolean)),
    ];
    if (before.join(' ') === wanted.join(' ')) continue;
    element.classList.remove(...before);
    const merge = host.theme?.classMerge;
    if (merge) element.className = merge(element.className, wanted.join(' '));
    else element.classList.add(...wanted);
    memory.set(element, wanted);
  }
  const styles = host.theme?.partStyles;
  const css = styles
    ? Object.entries(styles)
        .map(
          ([part, text]) =>
            `[part~='${part.replace(/[^a-z-]/g, '')}']{${text.replace(/[{}]/g, '')}}`,
        )
        .join('')
    : '';
  let sheet = root.querySelector<HTMLStyleElement>(
    'style[data-war-part-styles]',
  );
  if (!css) {
    sheet?.remove();
    return;
  }
  if (!sheet) {
    sheet = document.createElement('style');
    sheet.setAttribute('data-war-part-styles', '');
    root.append(sheet);
  }
  const layered = layerCss(host, 'parts', css);
  if (sheet.textContent !== layered) sheet.textContent = layered;
}

registerDataViewFeatures({ syncParts, partReference });
