/** Locale and configuration lookups a toggle button needs from its first render. */

/**
 * A valid BCP 47 tag, or `undefined` when the input is empty or malformed.
 * @exception sync-public-contract: called only by the public getter effectiveLocale and formatToggleCount, which are synchronous.
 */
export function resolveLocaleTag(input: unknown): string | undefined {
  if (typeof input !== 'string' || !input.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(input.trim())[0];
  } catch {
    return undefined;
  }
}

/**
 * Looks for a setting on the nearest `<war-ui-config>` ancestor, then on the global `WarUIConfig`.
 * @exception sync-public-contract: called only by the public getter WarToggleButton.effectiveLocale, which is synchronous.
 */
export function toggleConfigValue(
  host: Element,
  name: string,
): string | undefined {
  const near = host.closest('war-ui-config')?.getAttribute(name);
  if (near) return near;
  const global = (globalThis as { WarUIConfig?: Record<string, unknown> })
    .WarUIConfig;
  const value = global?.[name];
  return typeof value === 'string' && value ? value : undefined;
}

/** True when the global `WarUITestMode` flag collapses transitions to zero. @exception default-path */
export function isWarUITestMode(): boolean {
  return (globalThis as { WarUITestMode?: unknown }).WarUITestMode === true;
}

/**
 * Locale to use: explicit prop, configuration, then the language resolved from `lang`.
 * @exception sync-public-contract: called only by the public getter WarToggleButton.effectiveLocale, which is synchronous.
 */
export function resolveToggleLocale(
  explicit: unknown,
  configured: unknown,
  fromLang: string,
): string {
  return (
    resolveLocaleTag(explicit) ??
    resolveLocaleTag(configured) ??
    resolveLocaleTag(fromLang) ??
    'en'
  );
}
