import { createWidthWatcher } from '../../base/size-watch.js';
import type { WarSwitchCause } from './switch-types.js';

/** One ResizeObserver shared by every switch that watches its width. */
export const watchSize = createWidthWatcher();

export const optional = {
  fromAttribute: (value: string | null) => value ?? undefined,
};

export const optionalBoolean = {
  fromAttribute: (value: string | null) =>
    value === null ? undefined : value !== 'false',
};

export const isUser = (cause: WarSwitchCause) =>
  cause === 'pointer' || cause === 'keyboard';
