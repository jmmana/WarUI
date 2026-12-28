/** Which rows are shown, and what happens when that changes. */
import { devWarn } from '../../base/dev-warn.js';
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { GridRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** A predicate that throws leaves the row in view. */
function isAccepted(
  descriptor: WarPropertyDescriptor,
  object: object,
): boolean {
  try {
    return Boolean(descriptor.visibleWhen!(object, descriptor));
  } catch (error) {
    devWarn('war-property-grid', `visibleWhen failed: ${String(error)}`);
    return true;
  }
}

/** True when no rule hides the property. */
export const isShown = (
  descriptor: WarPropertyDescriptor,
  objects: readonly object[],
): boolean =>
  !descriptor.hidden &&
  descriptor.visible !== false &&
  (!descriptor.visibleWhen ||
    objects.every((object) => isAccepted(descriptor, object)));

/** What a draw found out about each row that a rule could hide. */
export type Seen = Map<
  string,
  { readonly path: readonly string[]; readonly shown: boolean }
>;

/** The row kept in view that is nearest to one that went away. */
export function getNearest(
  before: readonly string[],
  rows: readonly GridRow[],
  gone: string,
): string {
  const kept = new Set(rows.map((row) => row.id));
  const at = before.indexOf(gone);
  const next = before.slice(at + 1).find((id) => kept.has(id));
  return (
    next ??
    before
      .slice(0, at)
      .reverse()
      .find((id) => kept.has(id)) ??
    ''
  );
}

/** Moves the focus off a row that is about to leave. */
function applyLostFocus(
  context: GridContext,
  rows: readonly GridRow[],
): boolean {
  const { host } = context;
  const state = getState(host);
  const focused = (
    host.renderRoot as ShadowRoot
  ).activeElement?.closest<HTMLElement>('[data-row]')?.dataset.row;
  if (!focused || rows.some((row) => row.id === focused)) return false;
  const next = getNearest(state.order, rows, focused);
  state.active = state.pendingFocus = next;
  return Boolean(next);
}

/** Emits `war-visibility-change` and says what appeared. Runs before a draw. */
export function applyVisibility(
  context: GridContext,
  rows: readonly GridRow[],
  seen: Seen,
): void {
  const state = getState(context.host);
  const shown: string[] = [];
  const hidden: string[] = [];
  for (const [id, row] of seen) {
    const before = state.visibility.get(id);
    state.visibility.set(id, row.shown);
    if (before !== undefined && before !== row.shown)
      (row.shown ? shown : hidden).push(row.path.join('.'));
  }
  const moved = hidden.length > 0 && applyLostFocus(context, rows);
  state.order = rows.map((row) => row.id);
  if (!shown.length && !hidden.length) return;
  queueMicrotask(() => context.emit('visibility-change', { shown, hidden }));
  const messages = [
    shown.length && context.text('propertyGridShown', { count: shown.length }),
    moved && context.text('propertyGridFocusMoved'),
  ].filter(Boolean);
  if (messages.length) getRegion(context.host).announce(messages.join('. '));
}
