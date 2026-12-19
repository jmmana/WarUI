import type { WarPopover } from './war-popover.js';

/** Selector matching every element that can take keyboard focus inside the panel. */
export const FOCUSABLE =
  'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Attribute converter for boolean properties that default to true. */
export const BOOLEAN_DEFAULT_TRUE = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/** Named popovers, so `openByName` can find them. */
export const POPOVER_REGISTRY = new Map<string, WarPopover>();

/** Factory options registered per popover name. */
export const POPOVER_FACTORIES = new Map<string, Partial<WarPopover>>();

/** When each popover group last closed, in milliseconds. */
export const GROUP_CLOSED_AT = new Map<string, number>();

/** Live instance count and the running id counter shared by every popover. */
export const POPOVER_COUNTS = { instances: 0, counter: 0 };
