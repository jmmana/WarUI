/** The keys that open and close, by inline direction. */
import type { GridContext } from './features/grid.js';
import type { GridRow } from './property-rows.js';

/** What a key opens or closes, in inline terms: `InlineEnd` expands. */
export function getSideAction(
  context: GridContext,
  key: string,
): 'expand' | 'collapse' | undefined {
  const rtl = context.isRtl();
  const names: Record<string, string> = {
    ArrowLeft: rtl ? 'InlineEnd' : 'InlineStart',
    ArrowRight: rtl ? 'InlineStart' : 'InlineEnd',
  };
  const map: Readonly<Record<string, 'expand' | 'collapse'>> = {
    InlineEnd: 'expand',
    InlineStart: 'collapse',
    ...context.host.keyboardMap,
  };
  const name = names[key] ?? key;
  return Object.hasOwn(map, name) ? map[name] : undefined;
}

/**
 * In cell mode the side arrows walk the row, its name and its value in visual
 * order. False when the key still opens, closes or goes to the parent.
 */
export function handleCellStep(
  {
    context,
    row,
    element,
    event,
  }: {
    readonly context: GridContext;
    readonly row: GridRow;
    readonly element: HTMLElement;
    readonly event: KeyboardEvent;
  },
  isForward: boolean,
): boolean {
  if (context.host.navigationMode !== 'cell' || row.kind !== 'property')
    return false;
  const from = (event.target as HTMLElement).dataset['cell'];
  const isClosed = row.expandable && !row.expanded;
  if (!from && (!isForward || isClosed)) return false;
  const next = isForward
    ? from
      ? 'value'
      : 'name'
    : from === 'value'
      ? 'name'
      : undefined;
  const target = next
    ? element.querySelector<HTMLElement>(`[data-cell="${next}"]`)
    : element;
  target?.focus();
  return true;
}
