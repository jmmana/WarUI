/** Keyboard navigation and first focus of an open dropdown, downloaded on the first sign of use. */
import { findItem } from './dropdown-model.js';
import type { WarDropdownHost } from './dropdown-host.js';

/** Moves the highlight within the level of `from`, by a step or to one end. */
function updateHighlight(
  host: WarDropdownHost,
  by: number,
  from: string,
  absolute?: 'first' | 'last',
): void {
  const parents = host.parentsOf(from);
  const level =
    host.layout !== 'drilldown' && parents.length
      ? (findItem(host.source, parents.at(-1)!)?.children ?? [])
      : host.visibleItems();
  const list = level.filter((i) => host.reachable(i));
  if (!list.length) return;
  const index = list.findIndex((i) => i.id === from);
  let next = index + by;
  if (absolute) next = absolute === 'first' ? 0 : list.length - 1;
  else if (host.loop) next = (next + list.length) % list.length;
  else next = Math.min(list.length - 1, Math.max(0, next));
  if (host.virtual) host.updateScrollToItem(list[next]!.id);
  host.activate_(list[next]!.id);
}

/** Jumps to the item whose label starts with what was typed. */
function handleTypeAhead(host: WarDropdownHost, key: string): void {
  clearTimeout(host.typeTimer);
  host.typed += key.toLowerCase();
  host.typeTimer = setTimeout(
    () => (host.typed = ''),
    600,
  );
  const found = host
    .visibleItems()
    .find(
      (i) =>
        host.reachable(i) && i.label.toLowerCase().startsWith(host.typed),
    );
  if (found) host.activate_(found.id);
}

/** Tab closes the panel or moves inside it, as `tabBehaviour` asks. */
function handleTab(
  host: WarDropdownHost,
  event: KeyboardEvent,
  id: string,
): void {
  if (host.tabBehaviour === 'close') void host.hide('blur');
  else if (host.tabBehaviour === 'trap') {
    event.preventDefault();
    updateHighlight(host, event.shiftKey ? -1 : 1, id);
  }
}

/** Arrows, Home and End; false when the key is none of these moves. */
function handleArrow(
  host: WarDropdownHost,
  event: KeyboardEvent,
  search: boolean | undefined,
): boolean {
  const id = host.active;
  const item = findItem(host.source, id);
  const rtl = host.direction === 'rtl';
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  const columns = host.columns > 1 ? host.columns : 1;
  if (event.key === 'ArrowDown') updateHighlight(host, columns, id);
  else if (event.key === 'ArrowUp') updateHighlight(host, -columns, id);
  else if (event.key === 'Home' && !search) updateHighlight(host, 0, id, 'first');
  else if (event.key === 'End' && !search) updateHighlight(host, 0, id, 'last');
  else if (event.key === forward && item?.children)
    host.openSubmenu(id, true);
  else if (event.key === forward && columns > 1) updateHighlight(host, 1, id);
  else if (event.key === back && columns > 1 && !host.path.length)
    updateHighlight(host, -1, id);
  else if (event.key === back && host.path.length) host.closeLevel();
  else return false;
  return true;
}

/** The keys of the open list. */
export function handleListKey(
  host: WarDropdownHost,
  event: KeyboardEvent,
): void {
  const search = (event.composedPath()[0] as Element).matches?.(
    '[part="search"]',
  );
  const id = host.active;
  const item = findItem(host.source, id);
  if (handleArrow(host, event, search)) {
    // The move is done; only the default scroll is left to stop.
  } else if (
    (event.key === 'Enter' || (event.key === ' ' && !search)) &&
    item
  )
    void host.activateItem(item);
  else if (event.key === 'Escape' && host.path.length) host.closeLevel();
  else if (event.key === 'Tab') return handleTab(host, event, id);
  else if (
    !search &&
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey
  )
    handleTypeAhead(host, event.key);
  else return;
  event.preventDefault();
  event.stopPropagation();
}

/** Puts focus on the chosen item, the search box or the list, once rendered. */
export function focusDropdownPanel(host: WarDropdownHost): void {
  void host.updateComplete.then(() => {
    const search = host.renderRoot.querySelector<HTMLElement>('[part="search"]');
    const list = host.visibleItems().filter((i) => host.reachable(i));
    const chosen =
      host.initialFocus === 'last'
        ? list.at(-1)
        : host.initialFocus === 'selected'
          ? (list.find((i) => host.isChecked(i)) ?? list[0])
          : list[0];
    if (host.initialFocus !== 'none' && chosen)
      host.activate_(chosen.id, !search);
    if (search) search.focus();
    else if (host.focusMode === 'activedescendant' || !chosen)
      host.renderRoot
        .querySelector<HTMLElement>('[role="menu"],[role="listbox"]')
        ?.focus();
  });
}
