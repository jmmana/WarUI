import { type WarTriState } from './tri-state-types.js';

import { defaultOrder } from './tri-state-base-state-properties.js';

export { defaultOrder };

export const ariaChecked = {
  unchecked: 'false',
  indeterminate: 'mixed',
  checked: 'true',
} as const;

export function isState(value: unknown): value is WarTriState {
  return defaultOrder.some((state) => state === value);
}
