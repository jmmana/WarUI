import type { WarButtonBreakpointMap } from '../../components/button/button-layout.js';
import { isPlainObject } from './is-plain-object.js';
import { BREAKPOINT_KEY_SET, CUSTOM_SIZE_KEYS } from '../../components/button/button-layout.js';

/** True when the breakpoint map. */
export function isBreakpointMap(value: unknown): value is WarButtonBreakpointMap<unknown> {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  if (keys.length === 0) return false;
  if (keys.some((key) => CUSTOM_SIZE_KEYS.has(key))) return false;
  return keys.some((key) => BREAKPOINT_KEY_SET.has(key)) || keys.length > 0;
}
