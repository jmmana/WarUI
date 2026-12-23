/** Helpers for WarIconButton behaviour: timing values; feature helpers are re-exported. */

/** Non-negative finite milliseconds, or 0. */
export function toMs(value: unknown, max = 60_000): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
}

export {
  claimShortcut,
  matchesShortcut,
  parseShortcut,
  shortcutId,
  type ParsedShortcut,
} from './icon-button-shortcut-keys.js';
export {
  parseResponsive,
  type ResponsiveRule,
} from './icon-button-responsive-rules.js';
