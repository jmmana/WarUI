/**
 * The rules of an array that mark it without refusing a change, so that items
 * can be added one by one until they are met.
 */
import { isEqual } from './object-path.js';
import type { EffectiveDescriptor } from './constraints.js';
import type { Translate } from './property-validation.js';

/** How many items, and whether they may repeat. */
export function getListMessage(
  list: unknown,
  { minItems, maxItems, uniqueItems }: EffectiveDescriptor,
  text: Translate,
): string {
  if (!Array.isArray(list)) return '';
  if (minItems !== undefined && list.length < minItems)
    return text('propertyGridMinItems', { count: minItems });
  if (maxItems !== undefined && list.length > maxItems)
    return text('propertyGridMaxItems', { count: maxItems });
  const repeated =
    uniqueItems &&
    list.some((item, i) =>
      list.some((other, j) => j < i && isEqual(item, other)),
    );
  return repeated ? text('propertyGridUnique') : '';
}
