let developmentMode = false;

/**
 * Turns WarUI development warnings on or off for every component.
 * Warnings are off by default and nothing is ever reported outside the console.
 *
 * @param enabled Whether `devWarn` prints by default.
 */
export function setDevMode(enabled: boolean): void {
  developmentMode = enabled;
}

/**
 * Switches for automated test suites. Set `WarUITestMode.silentWarnings = true`
 * to keep `devWarn` quiet even when development mode is on. Set
 * `WarUITestMode.instantTransitions = true` so components that honour it
 * collapse their transitions to `0ms` (read when a component updates).
 */
export const WarUITestMode = {
  silentWarnings: false,
  instantTransitions: false,
};

/** Returns whether development warnings are globally enabled. */
export function isDevMode(): boolean {
  return developmentMode;
}

/**
 * Prints an accessibility or usage warning to the console in development.
 * Silent unless `setDevMode(true)` was called or `enabled` is true, so
 * components can keep a per-class switch such as `WarButton.development`.
 *
 * @param tag Element tag name, used as the message prefix.
 * @param msg Actionable message for the developer.
 * @param enabled Overrides the global development mode.
 * @example
 * devWarn('war-avatar', 'provide an alt text or set decorative.');
 * // console.warn: [war-avatar] provide an alt text or set decorative.
 */
export function devWarn(
  tag: string,
  msg: string,
  enabled: boolean = developmentMode,
): void {
  if (enabled && !WarUITestMode.silentWarnings) console.warn(`[${tag}] ${msg}`);
}
