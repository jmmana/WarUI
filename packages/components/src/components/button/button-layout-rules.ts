/**
 * Rules the layout features share: the value a prop takes once provider
 * defaults apply, its base (no breakpoint) value, and the repair of unknown
 * values with a development warning. Imported only by layout features.
 */
import { enumOr } from '../../base/variants.js';
import { loadFeature } from '../../base/features.js';
import { closestOption } from './button-colors-base.js';
import { emitDevWarning, getButtonRuntime } from './button-host.js';
import {
  BUTTON_SIZES,
  collectUnknownBreakpointKeys,
  isBreakpointMap,
  isCustomSizeObject,
  resolveBreakpointSeries,
  type WarButtonCustomSize,
  type WarButtonNamedSize,
} from './button-layout.js';
import type { WarButton } from './war-button.js';

type LayoutProp =
  | 'size'
  | 'density'
  | 'shape'
  | 'fullWidth'
  | 'contentAlign'
  | 'overflow'
  | 'hitArea'
  | 'hitAreaPointer';

/** The prop's own value, or the provider default when the prop is unset. */
export function getLayoutValue(host: WarButton, prop: LayoutProp): unknown {
  if (prop === 'fullWidth' && host.block) return true;
  const own = (host as unknown as Record<string, unknown>)[prop];
  return own !== undefined ? own : getButtonRuntime(host).provider?.[prop];
}

/**
 * The value outside any breakpoint: the `base` entry of a breakpoint map (and
 * the responsive feature loads), else the normalised value, else `fallback`.
 */
export function getBaseLayoutValue<T>(
  host: WarButton,
  value: unknown,
  fallback: T,
  normalize: (value: unknown) => T | undefined,
): T {
  if (!isBreakpointMap(value)) return normalize(value) ?? fallback;
  void loadFeature(host, 'responsive');
  return resolveBreakpointSeries<T>(value as never, fallback, normalize).base;
}

/** A named size or a custom size object, else undefined. */
export function parseButtonSize(
  value: unknown,
): WarButtonNamedSize | WarButtonCustomSize | undefined {
  if (typeof value === 'string')
    return enumOr(value, BUTTON_SIZES, undefined);
  return isCustomSizeObject(value) ? value : undefined;
}

/** Warns once about each unknown breakpoint key of a map. */
export function emitBreakpointKeyWarnings(
  host: WarButton,
  prop: string,
  value: unknown,
): void {
  for (const key of collectUnknownBreakpointKeys(value))
    emitDevWarning(
      host,
      {
        code: 'invalid-breakpoint-key',
        prop,
        value: key,
        suggestion: 'base | sm | md | lg | xl',
        message:
          prop === 'size'
            ? `unknown breakpoint key "${key}" in size map; expected base, sm, md, lg, or xl.`
            : `unknown breakpoint key "${key}" in ${prop} map.`,
      },
      `bp:${prop}:${key}`,
    );
}

/** Warns about and repairs an unknown keyword or breakpoint key of a changed prop. */
export function applyLayoutFallback(
  host: WarButton,
  changed: Map<PropertyKey, unknown>,
  prop: 'density' | 'shape' | 'contentAlign' | 'overflow',
  options: readonly string[],
  fallback: string,
  suggest = false,
): void {
  const value: unknown = host[prop];
  if (!changed.has(prop) || value === undefined) return;
  if (typeof value !== 'string') {
    if (isBreakpointMap(value)) emitBreakpointKeyWarnings(host, prop, value);
    return;
  }
  if (options.includes(value)) return;
  (host as unknown as Record<string, unknown>)[prop] = fallback;
  emitDevWarning(host, {
    code: `invalid-${prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
    prop,
    value,
    suggestion: (suggest && closestOption(value, options)) || fallback,
    message: `unknown ${prop} "${value}", falling back to "${fallback}".`,
  });
}
