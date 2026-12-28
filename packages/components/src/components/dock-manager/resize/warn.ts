import { devWarn } from '../../../base/dev-warn.js';
import type { WarDockManager } from '../war-dock-manager.js';

/** The warnings each dock already gave: a drag asks again on every frame. */
const said = new WeakMap<WarDockManager, Set<string>>();

/**
 * Warns once for this key. It prints in development mode, or always when
 * `isAlways` is true.
 */
export function emitWarning(
  host: WarDockManager,
  key: string,
  text: string,
  isAlways?: boolean,
): void {
  const keys = said.get(host) ?? new Set<string>();
  said.set(host, keys);
  if (keys.has(key)) return;
  keys.add(key);
  devWarn('war-dock-manager', text, isAlways);
}
