import type { WarButton } from '../../components/button/war-button.js';
import { enumOr } from '../../base/variants.js';

/** Replaces a changed property value that is not one of `options` with `fallback`. */
export function applyEnumFallback(
  host: WarButton,
  changed: Map<PropertyKey, unknown>,
  prop: Extract<keyof WarButton, string>,
  options: readonly string[],
  fallback: string | undefined,
): void {
  const values = host as unknown as Record<string, unknown>;
  if (changed.has(prop)) values[prop] = enumOr(values[prop], options, fallback);
}
