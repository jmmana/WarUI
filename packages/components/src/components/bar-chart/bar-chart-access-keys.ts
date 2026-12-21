import type { AccessBar } from './bar-chart-access.js';
import type { AccessController } from './bar-chart-access.js';

import { openAccessHelp } from './bar-chart-access-help.js';

interface KeyContext {
  c: AccessController;
  event: KeyboardEvent;
  bars: AccessBar[];
  row: AccessBar[];
  bar: AccessBar;
  at: number;
  go: (target: AccessBar | undefined) => boolean;
}

/** Handles paging, Home, End, extremes and the help key. */
function handleNavigationKey(k: KeyContext): boolean | undefined {
  const { c, event, bars, row, at, go } = k;
  const page = c.options.pageSize ?? 10;
  if (event.key === 'PageDown')
    return go(row[Math.min(row.length - 1, at + page)]);
  if (event.key === 'PageUp') return go(row[Math.max(0, at - page)]);
  if (event.key === 'Home' || event.key === 'End') {
    const end = event.key === 'End';
    if (!event.ctrlKey) return go(end ? row.at(-1) : row[0]);
    const sorted = [...bars].sort(
      (a, b) =>
        a.seriesIndex - b.seriesIndex || a.categoryIndex - b.categoryIndex,
    );
    return go(end ? sorted.at(-1) : sorted[0]);
  }
  if (event.key === '>' || event.key === '<')
    return go(findExtremeBar(c, row, event.key === '>'));
  if (event.key === '?' && c.options.help) {
    openAccessHelp(c);
    return true;
  }
  return undefined;
}

/** Handles Shift plus an arrow key, which extends the selection. */
function handleSelectionKey(k: KeyContext): boolean | undefined {
  const { c, event, row, bar, at, go } = k;
  if (!(
    event.shiftKey &&
    event.key.startsWith('Arrow') &&
    c.host.selectionMode === 'multiple'
  ))
    return undefined;
  const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
  const target = row[at + step];
  if (!target) return true;
  c.host.select(`${bar.category}|${bar.series}`);
  c.host.select(`${target.category}|${target.series}`);
  return go(target);
}

/** Handles typing to jump to a bar by its category name. */
function handleTypeAheadKey(k: KeyContext): boolean | undefined {
  const { c, event, row, bar, at, go } = k;
  const { typeAhead } = c.options;
  if (!(
    typeAhead &&
    /^[\p{L}\p{N}]$/u.test(event.key) &&
    !event.ctrlKey &&
    !event.metaKey
  ))
    return undefined;
  clearTimeout(c.bufferTimer);
  c.buffer += event.key.toLowerCase();
  c.bufferTimer = setTimeout(
    () => (c.buffer = ''),
    (typeAhead === true ? undefined : typeAhead.timeoutMs) ?? 600,
  );
  const order = [...row.slice(at + 1), ...row.slice(0, at + 1)];
  const match = (b: AccessBar) => b.category.toLowerCase().startsWith(c.buffer);
  go(c.buffer.length > 1 && match(bar) ? bar : order.find(match));
  return true;
}

/** Handles the extra keys of a focused bar. */
export function handleAccessKey(
  c: AccessController,
  event: KeyboardEvent,
  id: string,
): boolean {
  const bars = c.host.barList();
  const bar = bars.find((b) => b.id === id);
  if (!bar) return false;
  const go = (target: AccessBar | undefined) => {
    if (!target) return false;
    c.host.focusBar(target.category, target.series);
    return true;
  };
  const row = bars.filter((b) => b.seriesIndex === bar.seriesIndex);
  const k: KeyContext = { c, event, bars, row, bar, at: row.indexOf(bar), go };
  return (
    handleNavigationKey(k) ??
    handleSelectionKey(k) ??
    handleTypeAheadKey(k) ??
    false
  );
}

/** Finds the lowest or highest bar. */
export function findExtremeBar(
  c: AccessController,
  bars: AccessBar[],
  high: boolean,
): AccessBar | undefined {
  return [...bars].sort((a, b) =>
    high ? b.value - a.value : a.value - b.value,
  )[0];
}

/** Focuses the lowest or highest bar. */
export function focusExtremeBar(c: AccessController, high: boolean): boolean {
  const bar = findExtremeBar(c, c.host.barList(), high);
  return bar ? c.host.focusBar(bar.category, bar.series) : false;
}
