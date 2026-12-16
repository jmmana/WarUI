import type { WarButton } from '../../components/button/war-button.js';
import { isBreakpointMap } from '../../components/button/button-layout.js';
import { emitBreakpointKeyWarnings } from './emit-breakpoint-key-warnings.js';
import { emitDevWarning } from '../../components/button/button-host.js';
import { getClosestOption } from '../../components/button/button-colors-base.js';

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
    suggestion: (suggest && getClosestOption(value, options)) || fallback,
    message: `unknown ${prop} "${value}", falling back to "${fallback}".`,
  });
}
