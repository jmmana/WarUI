import type { WarButtonCustomSize } from '../../components/button/button-layout.js';
import { isPlainObject } from './is-plain-object.js';
import { CUSTOM_SIZE_KEYS } from '../../components/button/button-layout.js';

/** True when the custom size object. */
export function isCustomSizeObject(value: unknown): value is WarButtonCustomSize {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => CUSTOM_SIZE_KEYS.has(key));
}
