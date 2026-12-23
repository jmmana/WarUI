import { isPlainObject } from './is-plain-object.js';
import { BREAKPOINT_KEY_SET } from '../../components/button/button-layout.js';

/** Returns the unknown breakpoint keys. */
export function getUnknownBreakpointKeys(value: unknown): string[] {
  if (!isPlainObject(value)) return [];
  return Object.keys(value).filter((key) => !BREAKPOINT_KEY_SET.has(key));
}
