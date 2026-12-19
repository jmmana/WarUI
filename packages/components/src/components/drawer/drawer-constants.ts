import type { WarDrawerReason, WarDrawerOutcome } from './drawer-types.js';

let unlockPage: (() => void) | undefined;

export const PLACEMENTS = ['left', 'right', 'top', 'bottom', 'start', 'end'] as const;

export const MODES = ['temporary', 'persistent', 'permanent'] as const;

export const BACKDROPS = ['dimmed', 'transparent', 'none'] as const;

export const DIRECTION_SCAN_LIMIT = 500;

export const outcome = (
  reason: WarDrawerReason,
  part: Partial<WarDrawerOutcome> = {},
): WarDrawerOutcome => ({
  completed: false,
  cancelled: false,
  interrupted: false,
  reason,
  ...part,
});
