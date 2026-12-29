/** The keys that open and close, by inline direction. */
import type { GridContext } from './features/grid.js';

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
