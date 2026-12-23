import { escapes } from './select-policy-create.js';

/** Text by default; HTML only with an explicit opt-in and a sanitizer. */
export function selectRenderLabel(
  label: string,
  options: { html?: boolean; sanitize?: (html: string) => string } = {},
): { kind: 'text' | 'html'; value: string } {
  if (options.html && options.sanitize)
    return { kind: 'html', value: options.sanitize(label) };
  return {
    kind: 'text',
    value: label.replace(/[&<>"']/g, (c) => escapes[c] as string),
  };
}


/** Rows to render for a virtual list, with stable keys. */
export function selectVirtualRows(input: {
  count: number;
  rowHeight: number;
  scrollTop: number;
  viewport: number;
  overscan?: number;
}) {
  const over = input.overscan ?? 3;
  const first = Math.max(
    0,
    Math.floor(input.scrollTop / input.rowHeight) - over,
  );
  const last = Math.min(
    input.count - 1,
    Math.ceil((input.scrollTop + input.viewport) / input.rowHeight) + over,
  );
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => ({
    key: `row-${first + i}`,
    index: first + i,
    top: (first + i) * input.rowHeight,
  }));
}


/** Memoises a render function by option key. */
export function selectMemoRender<T>(render: (key: string) => T) {
  const cache = new Map<string, T>();
  const memo = (key: string) => {
    if (!cache.has(key)) cache.set(key, render(key));
    return cache.get(key) as T;
  };
  return Object.assign(memo, { size: () => cache.size });
}


/** Reports which framework outputs differ from the first. */
export function selectSlotParity(outputs: Record<string, string>): {
  identical: boolean;
  differing: string[];
} {
  const entries = Object.entries(outputs);
  const reference = entries[0]?.[1];
  const differing = entries
    .filter(([, html]) => html !== reference)
    .map(([name]) => name);
  return { identical: differing.length === 0, differing };
}
export type { SelectModeWarning, SelectBulk, SelectGroupNode } from './select-policy-groups.js';
export { selectModeSwitchWarning, selectBulkNone, selectBulkAll, selectBulkToggle, selectBulkHas, selectBulkCount, selectGroupTags, selectLazyIndex, selectSearchKeys, selectFilterKeys, selectNestGroups } from './select-policy-groups.js';
export type { SelectCreateOutcome, SelectCommitOn, SelectCreationEvent } from './select-policy-create.js';
export { selectCreateWithRollback, selectShouldCommit, selectInlineCompletion, selectCreationAnnouncement, selectCanCommitToken, selectSplitTokens } from './select-policy-create.js';
export type { SelectPortalTarget, SelectRect } from './select-policy-overlay.js';
export { selectPortalTarget, selectCollisionArea, selectPositionCoordinates, selectInlineListbox, selectOverlayStack, selectToggleReconciler, selectTouchIntent, selectNeedsNextPage, selectKeepActive, selectShortcutReference } from './select-policy-overlay.js';
