import { virtualScrollerEditable } from './virtual-scroller-a11y.js';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleSpeakPosition } from './virtual-scroller-search.js';
import { handleLeaveFeed } from './virtual-scroller-layout-feed.js';
import { getVertical, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleNextEnabled, setFocus } from './virtual-scroller-focus-state.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleKeyboardReorder } from './virtual-scroller-drag-reorder.js';
import { handleTypeAhead } from './virtual-scroller-type-ahead.js';
import { handleSelectableAt } from './virtual-scroller-selection.js';

/** Executes handleKeydown for WarVirtualScroller. */
export function handleKeydown(host: VirtualScrollerHost, event: KeyboardEvent): void {
  host.onKey(event);
}

type KeyDirection = { vertical: boolean; forward: string; back: string };

/** Leaves a feed with Ctrl+Home or Ctrl+End. */
function handleFeedLeaveKey(host: VirtualScrollerHost, event: KeyboardEvent): boolean {
  if (
    host.role !== 'feed' ||
    !event.ctrlKey ||
    (event.key !== 'End' && event.key !== 'Home')
  )
    return false;
  event.preventDefault();
  handleLeaveFeed(host, event.key === 'End' ? 1 : -1);
  return true;
}

/** Computes the arrow, page, home and end target index per key. */
function computeKeyMoves(host: VirtualScrollerHost, here: number, direction: KeyDirection): Record<string, number> {
  const { vertical, forward, back } = direction;
  const lanes = host.laneCount;
  const page =
    host.pageStep === 'viewport'
      ? Math.max(1, Math.floor(host.viewportSize / host.itemSize) - 1)
      : Math.max(1, host.pageStep);
  const moves: Record<string, number> =
    lanes > 1
      ? {
          [vertical ? 'ArrowDown' : forward]: here + lanes,
          [vertical ? 'ArrowUp' : back]: here - lanes,
          [vertical ? forward : 'ArrowDown']: here + 1,
          [vertical ? back : 'ArrowUp']: here - 1,
        }
      : {
          [vertical ? 'ArrowDown' : forward]: here + 1,
          [vertical ? 'ArrowUp' : back]: here - 1,
        };
  Object.assign(moves, {
    PageDown: here + page,
    PageUp: here - page,
    Home: 0,
    End: host.totalItems - 1,
  });
  if (host.role === 'feed')
    Object.assign(moves, { PageDown: here + 1, PageUp: here - 1 });
  return moves;
}

/** Finds the row to jump to for header, tree and group keys, or handles them. */
function handleRowKey(host: VirtualScrollerHost, event: KeyboardEvent, here: number): boolean {
  const rows = host.rows;
  if (!rows) return false;
  const row = rows[here];
  const headers = rows
    .map((r, i) => (r.kind === 'header' ? i : -1))
    .filter((i) => i >= 0);
  let jump: number | undefined;
  if (event.ctrlKey && event.key === 'ArrowDown')
    jump = headers.find((i) => i > here);
  else if (event.ctrlKey && event.key === 'ArrowUp')
    jump = [...headers].reverse().find((i) => i < here);
  else if (host.tree && row?.hasChildren && event.key === 'ArrowRight' && !row.expanded) {
    event.preventDefault();
    host.toggleNode(row.key, true);
    return true;
  } else if (host.tree && event.key === 'ArrowLeft' && row) {
    event.preventDefault();
    if (row.expanded) {
      host.toggleNode(row.key, false);
      return true;
    }
    const parent = row.path.at(-1);
    const at = rows.findIndex((r) => r.key === parent);
    if (at >= 0) jump = at;
  } else if (
    (event.key === 'Enter' || event.key === ' ') &&
    row?.kind === 'header' &&
    host.collapsible
  ) {
    event.preventDefault();
    host.toggleGroup(virtualScrollerGroupId(row.path));
    return true;
  }
  if (jump === undefined) return false;
  event.preventDefault();
  host.activeIndex = jump;
  void host.scrollToIndex(jump, handleKeyAlign(host));
  return true;
}

/** Re-targets a viewport-sized page key by the real offset. */
function resolvePageTarget(host: VirtualScrollerHost, event: KeyboardEvent, here: number, next: number): number {
  if (
    host.pageStep !== 'viewport' ||
    host.role === 'feed' ||
    (event.key !== 'PageDown' && event.key !== 'PageUp') ||
    host.viewportSize <= 0
  )
    return next;
  const edge =
    host.offsetOf(here) +
    (event.key === 'PageDown' ? host.viewportSize : -host.viewportSize);
  const at = host.findIndexAtOffset(Math.max(0, edge));
  return event.key === 'PageDown'
    ? Math.max(here + 1, at - 1)
    : Math.min(here - 1, at);
}

/** Wraps the target around the ends when wrap navigation is on. */
function resolveWrapTarget(host: VirtualScrollerHost, event: KeyboardEvent, next: number, direction: KeyDirection): number {
  if (!host.wrapNavigation || host.laneCount > 1) return next;
  const { vertical, forward, back } = direction;
  const step =
    event.key === (vertical ? 'ArrowDown' : forward)
      ? 1
      : event.key === (vertical ? 'ArrowUp' : back)
        ? -1
        : 0;
  if (step > 0 && next > host.totalItems - 1) return 0;
  if (step < 0 && next < 0) return host.totalItems - 1;
  return next;
}

/** Moves focus and selection to the target and scrolls it into view. */
function applyKeyTarget(host: VirtualScrollerHost, event: KeyboardEvent, here: number, target: number): void {
  host.activeIndex = target;
  setFocus(host, target);
  if (event.shiftKey && host.selectionMode === 'multiple') {
    host.anchorKey ??= handleKeyOf(host, here);
    host.selectRange(host.anchorKey, handleKeyOf(host, target));
  }
  const arrived = host.scrollToIndex(host.activeIndex, handleKeyAlign(host));
  if (
    host.announcePosition === 'on-focus-jump' &&
    ['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
  )
    void arrived.then(() => handleSpeakPosition(host));
  if (host.focusOnArrive || host.focusModel === 'roving') {
    host.focusIndex = host.activeIndex;
    host.requestUpdate();
    void arrived
      .then(() => host.updateComplete)
      .then(() =>
        host.renderRoot
          .querySelector<HTMLElement>(`[data-index="${host.activeIndex}"]`)
          ?.focus({ preventScroll: true }),
      );
  }
  host.speak(
    host.messages?.position
      ? host.messages.position
          .replace('{index}', String(host.activeIndex + 1))
          .replace('{count}', String(host.totalItems))
      : `Item ${host.activeIndex + 1} of ${host.totalItems}`,
    'verbose',
  );
}

/** Handles onKey callback for WarVirtualScroller. */
export function handleKey(host: VirtualScrollerHost, event: KeyboardEvent): void {
  host.interrupt();
  if (virtualScrollerEditable(event.target)) return;
  const last = host.totalItems - 1;
  if (last >= 0 && handleMatchesShortcut(host, event)) {
    event.preventDefault();
    handleSpeakPosition(host);
    return;
  }
  if (last < 0 || !host.keyboardNavigation) return;
  if (handleFeedLeaveKey(host, event)) return;
  const vertical = getVertical(host);
  const here =
    host.activeIndex < 0 ? handleRangeOf(host).visibleStart : host.activeIndex;
  if (handleInteractKey(host, event, here)) return;
  const direction: KeyDirection = {
    vertical,
    forward: host.rtl && !vertical ? 'ArrowLeft' : 'ArrowRight',
    back: host.rtl && !vertical ? 'ArrowRight' : 'ArrowLeft',
  };
  const moves = computeKeyMoves(host, here, direction);
  if (handleRowKey(host, event, here)) return;
  let next = moves[event.key];
  if (next === undefined) return;
  event.preventDefault();
  next = resolveWrapTarget(host, event, resolvePageTarget(host, event, here, next), direction);
  let target = Math.max(0, Math.min(last, next));
  if (host.disabledBehavior === 'skip-focus' && host.itemDisabled) {
    const step: 1 | -1 =
      event.key === 'Home' ? 1 : event.key === 'End' ? -1 : target >= here ? 1 : -1;
    const found = handleNextEnabled(host, target, step);
    if (found < 0) return;
    target = found;
  }
  applyKeyTarget(host, event, here, target);
}

/** Executes keyAlign for WarVirtualScroller. */
export function handleKeyAlign(host: VirtualScrollerHost): 'auto' | 'center' | 'start' {
  return host.scrollAlignment === 'nearest' ? 'auto' : host.scrollAlignment;
}

/** Executes matchesShortcut for WarVirtualScroller. */
export function handleMatchesShortcut(host: VirtualScrollerHost, event: KeyboardEvent): boolean {
  const parts = (host.positionShortcut ?? '').toLowerCase().split('+');
  const key = parts.pop()?.trim();
  return (
    !!key &&
    event.key.toLowerCase() === key &&
    event.ctrlKey === parts.includes('ctrl') &&
    event.shiftKey === parts.includes('shift') &&
    event.altKey === parts.includes('alt') &&
    event.metaKey === (parts.includes('meta') || parts.includes('cmd'))
  );
}

/** Opens the context menu from the ContextMenu or Shift+F10 key. */
function handleMenuKey(host: VirtualScrollerHost, event: KeyboardEvent, here: number): boolean {
  if (here < 0 || here >= host.totalItems) return false;
  const rect = host.renderRoot
    .querySelector<HTMLElement>(`[data-index="${here}"]`)
    ?.getBoundingClientRect();
  host.openMenu(here, 'keyboard', rect?.x ?? 0, rect?.y ?? 0, event, rect);
  event.preventDefault();
  return true;
}

/** Selects the active row with Space or Enter following the selection rules. */
function handleSelectKey(host: VirtualScrollerHost, event: KeyboardEvent, here: number): boolean {
  if (host.rows && host.rows[here]?.kind !== 'item') return false;
  event.preventDefault();
  setFocus(host, here);
  const id = handleKeyOf(host, here);
  if (!handleSelectableAt(host, here)) return true;
  const multiple = host.selectionMode === 'multiple';
  if (event.ctrlKey) {
    const keep = host.anchorKey;
    host.toggleSelection(id);
    host.anchorKey = keep;
  } else if (event.shiftKey && multiple && host.anchorKey !== undefined)
    host.selectRange(host.anchorKey, id);
  else if (multiple && host.selectionBehavior === 'toggle')
    host.toggleSelection(id);
  else if (host.allowDeselect && host.selectionMode === 'single' && host.isSelected(id))
    host.toggleSelection(id);
  else host.select(id);
  return true;
}

/** Executes interactKey for WarVirtualScroller. */
export function handleInteractKey(host: VirtualScrollerHost, event: KeyboardEvent, here: number): boolean {
  const target = event.target as HTMLElement | null;
  if (target !== getViewportEl(host) && !target?.closest?.('.item')) return false;
  host.modality = 'keyboard';
  const key = event.key;
  if (key === 'ContextMenu' || (key === 'F10' && event.shiftKey))
    return handleMenuKey(host, event, here);
  if (handleKeyboardReorder(host, event, here)) return true;
  if (handleTypeAhead(host, event)) return true;
  if (host.selectionMode === 'none') return false;
  if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a' && host.selectionMode === 'multiple') {
    event.preventDefault();
    host.selectAll();
    return true;
  }
  if ((key === ' ' || key === 'Enter') && here >= 0 && here < host.totalItems)
    return handleSelectKey(host, event, here);
  return false;
}
