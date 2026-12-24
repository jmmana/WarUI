/**
 * The `data-testid` naming scheme of WarDataView. `p` is `testIdPrefix` (default `wdv`):
 *
 * | Element | Test ID |
 * | --- | --- |
 * | item | `p-row-{key}` |
 * | cell of an item (`content` when the item has no columns) | `p-cell-{key}-{field}` |
 * | selection checkbox of an item | `p-select-{key}` |
 * | column header | `p-header-{field}` |
 * | named part inside an item | `p-{part}-{key}` |
 * | named part outside the items | `p-{part}` |
 * | cell that holds the selection checkbox | `p-cell-{key}-select` |
 *
 * A second element that would get the same ID gets `-2`, the third `-3`.
 * Keys and field names keep letters, digits and `_`; every other character is
 * written `~` plus its code in hex (`a b` is `a~20b`). Changing an ID of this
 * scheme is a breaking change.
 */

/** Parts that carry a test ID. */
export const TEST_ID_PARTS = [
  'toolbar', 'search-input', 'sort-button', 'sort-direction', 'facets', 'facet-option', 'chip', 'clear-all',
  'header', 'items', 'footer', 'empty', 'error', 'retry', 'skeleton', 'pager', 'load-more',
  'bulk-bar', 'selection-summary', 'context-menu', 'edit-form', 'editor-input', 'editor-error', 'batch-save',
  'drag-handle', 'detail-toggle', 'detail', 'tree-toggle', 'group-header', 'group-checkbox', 'group-more', 'group-footer',
] as const;

const CHECKBOX = '[part~="selection-checkbox"]';
const SELECTOR = [
  '[data-war-row]',
  '[role="gridcell"]',
  '[role="columnheader"][data-field]',
  CHECKBOX,
  ...TEST_ID_PARTS.map((part) => `[part~="${part}"]`),
].join(',');

/** What the IDs of one list are made of: the prefix and the columns shown, in order. */
export interface TestIdScheme {
  prefix: string;
  fields: readonly string[];
}

/** Writes a key or a field name as a segment of a test ID. */
export function formatTestId(value: string): string {
  return value.replace(/[^A-Za-z0-9_]/g, (char) => `~${char.charCodeAt(0).toString(16)}`);
}

/** The ID of an element inside an item, `key` being the item's segment. */
function getItemTestId(element: Element, key: string, { prefix, fields }: TestIdScheme): string | undefined {
  if (element.matches('[data-war-row]')) return `${prefix}-row-${key}`;
  if (element.matches(CHECKBOX)) return `${prefix}-select-${key}`;
  if (element.getAttribute('role') !== 'gridcell') return undefined;
  // A cell of the table layout is numbered after its column.
  const column = fields[Number(element.getAttribute('aria-colindex')) - 1];
  const field = element.getAttribute('data-field') ?? column ?? (element.querySelector(CHECKBOX) ? 'select' : 'content');
  return `${prefix}-cell-${key}-${formatTestId(field)}`;
}

/** The ID of one element, or nothing when the scheme has none for it. */
function getTestId(element: Element, scheme: TestIdScheme): string | undefined {
  const { prefix } = scheme;
  const row = element.closest('[data-war-row]');
  const key = row ? formatTestId(row.getAttribute('data-key') ?? '') : undefined;
  if (key !== undefined) {
    const own = getItemTestId(element, key, scheme);
    if (own !== undefined) return own;
  }
  const field = element.getAttribute('data-field');
  if (element.getAttribute('role') === 'columnheader' && field) return `${prefix}-header-${formatTestId(field)}`;
  const part = TEST_ID_PARTS.find((name) => element.matches(`[part~="${name}"]`));
  if (!part) return undefined;
  return key === undefined ? `${prefix}-${part}` : `${prefix}-${part}-${key}`;
}

/**
 * Writes the test IDs of a shadow root, or removes them when `scheme` is not
 * given, and returns the elements that carry one. `own` is the result of the
 * last call. A `data-testid` a template wrote itself is left as it is.
 */
export function syncTestIds(root: ParentNode, scheme: TestIdScheme | undefined, own: Set<Element>): Set<Element> {
  const next = new Set<Element>();
  const seen = new Map<string, number>();
  if (scheme)
    for (const element of root.querySelectorAll(SELECTOR)) {
      if (element.hasAttribute('data-testid') && !own.has(element)) continue;
      const base = getTestId(element, scheme);
      if (base === undefined) continue;
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      const id = count === 1 ? base : `${base}-${count}`;
      if (element.getAttribute('data-testid') !== id) element.setAttribute('data-testid', id);
      next.add(element);
    }
  for (const element of own) if (!next.has(element)) element.removeAttribute('data-testid');
  return next;
}
