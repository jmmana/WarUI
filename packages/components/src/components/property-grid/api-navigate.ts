/** Opening, focusing and scrolling to rows by path (F14, F15, F16). */
import type { Core } from './api-core.js';
import {
  getPathId,
  scrollToPath,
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

export function createNavigation(core: Core) {
  const { grid } = core;
  const find = (path: string) => {
    const id = getPathId(core, path);
    return core.rows().find((row) => row.id === id);
  };

  /** Changes what is kept; the draw tells `expand` with `core.trigger`. */
  function setOpen(row: GridRow, open: boolean): void {
    const state = getState(grid);
    if (row.kind === 'category') {
      if (open) state.closed.delete(row.id);
      else state.closed.add(row.id);
    } else if (open) state.open.add(row.id);
    else state.open.delete(row.id);
    core.trigger = 'api';
    core.source = 'api';
    grid.requestUpdate();
  }

  function isExpanded(path: string): boolean {
    const id = getPathId(core, path);
    if (!id) return false;
    if (id.startsWith('category:'))
      return Boolean(find(path)) && !getState(grid).closed.has(id);
    return getState(grid).open.has(id);
  }

  async function expandPath(path: string): Promise<boolean> {
    const row = find(path);
    if (!row) return false;
    const held = getAncestors(core.rows(), row.id);
    for (const one of [...held, row]) if (canOpen(one)) setOpen(one, true);
    await core.draw();
    return true;
  }

  async function collapsePath(path: string): Promise<boolean> {
    const row = find(path);
    if (!row || !canOpen(row)) return false;
    const focused = (grid.renderRoot as ShadowRoot).activeElement?.closest(
      '[data-row]',
    ) as HTMLElement | null;
    const inside =
      focused &&
      getAncestors(core.rows(), focused.dataset.row!).some(
        (one) => one.id === row.id,
      );
    setOpen(row, false);
    if (inside) getState(grid).active = row.id;
    await core.draw();
    // Focus goes to what closed over it.
    if (inside) core.element(row.id)?.focus();
    return true;
  }

  const toggleExpand = (path: string) =>
    isExpanded(path) ? collapsePath(path) : expandPath(path);

  async function expandAll({ maxDepth = Infinity } = {}): Promise<void> {
    for (const row of core.rows())
      if (row.kind === 'category') setOpen(row, true);
      else if (row.expandable && row.path.length <= maxDepth)
        setOpen(row, true);
    await core.draw();
  }

  async function collapseAll({
    keep = [] as readonly string[],
  } = {}): Promise<void> {
    const kept = new Set(
      keep.map((name) => find(name)?.id ?? `category:${name}`),
    );
    for (const row of core.rows())
      if (canOpen(row) && !kept.has(row.id)) setOpen(row, false);
    await core.draw();
  }

  /** Shows a hidden row if allowed to; false when it stays hidden. */
  async function reveal(
    id: string,
    { expandAncestors = true, clearFilter = true }: FocusPropertyOptions,
  ): Promise<boolean> {
    const isShown = () => core.rows(false).some((row) => row.id === id);
    if (isShown()) return true;
    if (grid.search.trim() && clearFilter) {
      grid.search = '';
      await core.draw();
    }
    if (!isShown() && expandAncestors) {
      for (const one of getAncestors(core.rows(), id)) setOpen(one, true);
      await core.draw();
    }
    return isShown();
  }

  async function focusProperty(
    path: string,
    options: FocusPropertyOptions = {},
  ): Promise<boolean> {
    const id = getPathId(core, path);
    if (!id || !(await reveal(id, options))) return false;
    const before = grid.selectedProperty;
    const state = getState(grid);
    state.active = state.pendingFocus = id;
    await core.draw();
    const row = core.element(id);
    if (!row) return false;
    row.scrollIntoView?.({ block: 'nearest' });
    row.focus();
    if (options.edit)
      row
        .querySelector<HTMLElement>(
          '[part="editor"], [part="value"] :is(input, select, textarea, button)',
        )
        ?.focus();
    if (options.select === false) grid.selectedProperty = before;
    return true;
  }

  /** Resolves when the scroll ends; the focus stays where it was. */
  async function scrollIntoView(
    path: string,
    options: ScrollIntoViewOptions = {},
  ): Promise<boolean> {
    const id = getPathId(core, path);
    const { expandAncestors = false } = options;
    const allowed = { expandAncestors, clearFilter: false };
    if (!id || !(await reveal(id, allowed))) return false;
    return scrollToPath(core, path, options);
  }

  function scrollToTop(): void {
    const scroller = core.scroller();
    if (scroller) scroller.scrollTop = 0;
  }

  return {
    isExpanded,
    expandPath,
    collapsePath,
    toggleExpand,
    expandAll,
    collapseAll,
    focusProperty,
    scrollIntoView,
    scrollToTop,
  };
}
