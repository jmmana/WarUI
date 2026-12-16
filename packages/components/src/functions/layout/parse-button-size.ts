import type { WarButtonCustomSize, WarButtonNamedSize } from '../../components/button/button-layout.js';
import { enumOr } from '../../base/variants.js';
import { BUTTON_SIZES, isCustomSizeObject } from '../../components/button/button-layout.js';

/** A named size or a custom size object, else undefined. */
export function parseButtonSize(
  value: unknown,
): WarButtonNamedSize | WarButtonCustomSize | undefined {
  if (typeof value === 'string')
    return enumOr(value, BUTTON_SIZES, undefined);
  return isCustomSizeObject(value) ? value : undefined;
}
