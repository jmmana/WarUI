import { virtualScrollerEditable } from './virtual-scroller-a11y.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { setFocus } from './virtual-scroller-focus-state.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleCollated } from './virtual-scroller-data-source.js';
import { handleDefaultText } from './virtual-scroller-masonry.js';
import { handleDisabledAt, syncSelection } from './virtual-scroller-selection.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';

/** Folds case, and optionally diacritics, for typeahead comparison. */
function foldTypeaheadText(host: VirtualScrollerHost, text: string): string {
  return (
    host.foldDiacritics ? text.normalize('NFD').replace(/\p{M}/gu, '') : text
  ).toLowerCase();
}

/** Finds the next enabled item whose text matches the typeahead query. */
function findTypeaheadMatch(host: VirtualScrollerHost, query: string, start: number, skipCurrent: boolean): number {
  const collator = host.typeaheadMatchMode
    ? new Intl.Collator(host.language, { sensitivity: 'base' })
    : null;
  const test = (text: string) =>
    collator
      ? handleCollated(host, collator, text, query)
      : typeof host.typeaheadMatcher === 'function'
        ? host.typeaheadMatcher(text, query)
        : host.typeaheadMatcher === 'contains'
          ? text.includes(query)
          : text.startsWith(query);
  const total = host.totalItems;
  for (let n = skipCurrent ? 1 : 0; n <= total; n++) {
    const i = (start + n + total) % total;
    const text = foldTypeaheadText(
      host,
      host.getItemText?.(host.itemAt(i), i) ?? handleDefaultText(host, i),
    );
    if (!handleDisabledAt(host, i) && test(text)) return i;
  }
  return -1;
}

/** Executes typeAhead for WarVirtualScroller. */
export function handleTypeAhead(host: VirtualScrollerHost, event: KeyboardEvent): boolean {
  if (!host.typeahead || event.ctrlKey || event.metaKey || event.altKey)
    return false;
  if (virtualScrollerEditable(event.target)) return false;
  if (event.key === ' ' && !host.typed) return false;
  if (event.key.length !== 1) return false;
  clearTimeout(host.typedTimer);
  host.typedTimer = setTimeout(() => (host.typed = ''), host.typeaheadTimeout);
  host.typed += event.key;
  const repeat_ =
    host.typed.length > 1 && [...host.typed].every((c) => c === host.typed[0]);
  const raw = repeat_ ? host.typed[0]! : host.typed;
  const start =
    host.focusAt >= 0 ? host.focusAt : handleRangeOf(host).visibleStart - 1;
  if (host.onTypeaheadSearch) {
    event.preventDefault();
    void Promise.resolve(host.onTypeaheadSearch(raw, start)).then((at) => {
      if (typeof at !== 'number' || at < 0 || at >= host.totalItems) return;
      setFocus(host, at);
      void host.focusItem(handleKeyOf(host, at));
    });
    return true;
  }
  const found = findTypeaheadMatch(
    host,
    foldTypeaheadText(host, raw),
    start,
    repeat_ || host.typed.length === 1,
  );
  if (found >= 0) {
    event.preventDefault();
    setFocus(host, found);
    void host.focusItem(handleKeyOf(host, found));
  }
  return true;
}

/** Moves focus to a fallback item when the focused key disappeared. */
function recoverLostFocus(host: VirtualScrollerHost): void {
  const at = Math.min(Math.max(0, host.totalItems - 1), host.focusAt);
  const next =
    host.focusFallback === 'none' || !host.totalItems
      ? -1
      : host.focusFallback === 'previous'
        ? Math.max(0, at - 1)
        : Math.min(host.totalItems - 1, at);
  const lost = host.focusKey;
  host.focusKey = next >= 0 ? handleKeyOf(host, next) : undefined;
  host.focusAt = next;
  if (host.focusInside) {
    if (next >= 0) void host.focusItem(host.focusKey);
    else {
      host.focusInside = false;
      host.parking = true;
      getViewportEl(host)?.focus({ preventScroll: true });
      host.parking = false;
      host.focusInside = true;
    }
  }
  host.send('focusrecovered', {
    reason: host.filtered ? 'filtered' : 'removed',
    key: host.focusKey,
    index: next,
    previousKey: lost,
  });
  if (host.focusInside)
    host.speak(
      next >= 0
        ? host.t('itemOf', { index: next + 1, total: host.totalItems })
        : host.t('empty'),
      'normal',
    );
}

/** Executes missing for WarVirtualScroller. */
export function handleMissing(host: VirtualScrollerHost): void {
  syncSelection(host);
  const live = new Set(host.keysByIndex.length ? host.keysByIndex : []);
  if (!host.items && !host.rows) return;
  const gone: unknown[] = [];
  for (const key of host.picked) if (!live.has(key)) gone.push(key);
  if (host.focusKey !== undefined && !live.has(host.focusKey)) {
    gone.push(host.focusKey);
    recoverLostFocus(host);
  } else if (host.focusKey !== undefined) {
    host.focusAt = host.keysByIndex.indexOf(host.focusKey);
    if (host.focusIndex >= 0 && host.focusIndex !== host.focusAt) {
      host.focusIndex = host.focusAt;
      host.requestUpdate();
    }
  }
  if (!gone.length && !host.picked.size) return;
  const pickedGone = gone.filter((k) => host.picked.has(k));
  if (pickedGone.length && host.pruneSelection && !host.controlledSelection)
    host.picked = new Set([...host.picked].filter((k) => live.has(k)));
  if (gone.length)
    host.send('missingkeys', {
      keys: gone,
      orphaned: host.pruneSelection ? [] : pickedGone,
    });
}
