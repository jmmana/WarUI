/** Opening, focusing and scrolling to rows by path (F14, F15, F16). */
import type { Core } from './api-core.js';
import {
  getPathId,
  applyScrollTo,
  type ScrollIntoViewOptions,
} from './api-scroll.js';
import { getState } from './grid-state.js';
import type { GridRow } from './property-row.js';

export interface FocusPropertyOptions {
  /** Opens the editor of the row. */
  readonly edit?: boolean;
  readonly expandAncestors?: boolean;
  /** Empties the search when it hides the row. */
  readonly clearFilter?: boolean;
  /** `false` leaves the selection as it was. */
  readonly select?: boolean;
}

const EDITOR =
  '[part="editor"], [part="value"] :is(input, select, textarea, button)';

/** The headings and objects that hold a row, the nearest first. */
function getAncestors(rows: readonly GridRow[], id: string): GridRow[] {
  const at = rows.findIndex((row) => row.id === id);
  const held: GridRow[] = [];
  let level = rows[at]?.level ?? 0;
  for (let i = at - 1; i >= 0 && level > 1; i--) {
    const row = rows[i]!;
    if (row.level >= level) continue;
    level = row.level;
    held.push(row);
  }
  return held;
}

const canOpen = (row: GridRow): boolean =>
  row.kind === 'category' || row.expandable;

const getRowAt = (core: Core, path: string): GridRow | undefined => {
  const id = getPathId(core, path);
  return core.rows().find((row) => row.id === id);
};

/** Changes what is kept; the draw tells `expand` with `core.trigger`. */
function setOpen(core: Core, row: GridRow, open: boolean): void {
  const state = getState(core.grid);
  if (row.kind === 'category') {
    if (open) state.closed.delete(row.id);
    else state.closed.add(row.id);
  } else if (open) state.open.add(row.id);
  else state.open.delete(row.id);
  core.trigger = 'api';
  core.source = 'api';
  core.grid.requestUpdate();
}

function isExpanded(core: Core, path: string): boolean {
  const id = getPathId(core, path);
  if (!id) return false;
  const state = getState(core.grid);
  if (!id.startsWith('category:')) return state.open.has(id);
  return Boolean(getRowAt(core, path)) && !state.closed.has(id);
}

async function openPath(core: Core, path: string): Promise<boolean> {
  const row = getRowAt(core, path);
  if (!row) return false;
  const held = getAncestors(core.rows(), row.id);
  for (const one of [...held, row]) if (canOpen(one)) setOpen(core, one, true);
  await core.draw();
  return true;
}

async function closePath(core: Core, path: string): Promise<boolean> {
  const row = getRowAt(core, path);
  if (!row || !canOpen(row)) return false;
  const root = core.grid.renderRoot as ShadowRoot;
  const focused = root.activeElement?.closest<HTMLElement>('[data-row]');
  const inside =
    focused &&
    getAncestors(core.rows(), focused.dataset.row!).some(
      (one) => one.id === row.id,
    );
  setOpen(core, row, false);
  if (inside) getState(core.grid).active = row.id;
  await core.draw();
  // Focus goes to what closed over it.
  if (inside) core.element(row.id)?.focus();
  return true;
}

async function openAll(core: Core, maxDepth: number): Promise<void> {
  for (const row of core.rows())
    if (row.kind === 'category') setOpen(core, row, true);
    else if (row.expandable && row.path.length <= maxDepth)
      setOpen(core, row, true);
  await core.draw();
}

async function closeAll(core: Core, keep: readonly string[]): Promise<void> {
  const kept = new Set(
    keep.map((name) => getRowAt(core, name)?.id ?? `category:${name}`),
  );
  for (const row of core.rows())
    if (canOpen(row) && !kept.has(row.id)) setOpen(core, row, false);
  await core.draw();
}

/** Shows a hidden row if allowed to; false when it stays hidden. */
async function openHidden(
  core: Core,
  id: string,
  { expandAncestors = true, clearFilter = true }: FocusPropertyOptions,
): Promise<boolean> {
  const isShown = () => core.rows(false).some((row) => row.id === id);
  if (isShown()) return true;
  if (core.grid.search.trim() && clearFilter) {
    core.grid.search = '';
    await core.draw();
  }
  if (!isShown() && expandAncestors) {
    for (const one of getAncestors(core.rows(), id)) setOpen(core, one, true);
    await core.draw();
  }
  return isShown();
}

async function focusProperty(
  core: Core,
  path: string,
  options: FocusPropertyOptions,
): Promise<boolean> {
  const id = getPathId(core, path);
  if (!id || !(await openHidden(core, id, options))) return false;
  const { grid } = core;
  const before = grid.selectedProperty;
  const state = getState(grid);
  state.active = state.pendingFocus = id;
  await core.draw();
  const row = core.element(id);
  if (!row) return false;
  row.scrollIntoView?.({ block: 'nearest' });
  row.focus();
  if (options.edit) row.querySelector<HTMLElement>(EDITOR)?.focus();
  if (options.select === false) grid.selectedProperty = before;
  return true;
}

/** Resolves when the scroll ends; the focus stays where it was. */
async function handleScrollTo(
  core: Core,
  path: string,
  options: ScrollIntoViewOptions,
): Promise<boolean> {
  const id = getPathId(core, path);
  const { expandAncestors = false } = options;
  const allowed = { expandAncestors, clearFilter: false };
  if (!id || !(await openHidden(core, id, allowed))) return false;
  return applyScrollTo(core, path, options);
}

/** The methods that move through the rows. */
export function createNavigation(core: Core) {
  return {
    isExpanded: (path: string) => isExpanded(core, path),
    expandPath: (path: string) => openPath(core, path),
    collapsePath: (path: string) => closePath(core, path),
    toggleExpand: (path: string) =>
      isExpanded(core, path) ? closePath(core, path) : openPath(core, path),
    expandAll: ({ maxDepth = Infinity } = {}) => openAll(core, maxDepth),
    collapseAll: ({ keep = [] as readonly string[] } = {}) =>
      closeAll(core, keep),
    focusProperty: (path: string, options: FocusPropertyOptions = {}) =>
      focusProperty(core, path, options),
    scrollIntoView: (path: string, options: ScrollIntoViewOptions = {}) =>
      handleScrollTo(core, path, options),
    scrollToTop: (): void => {
      const scroller = core.scroller();
      if (scroller) scroller.scrollTop = 0;
    },
  };
}
