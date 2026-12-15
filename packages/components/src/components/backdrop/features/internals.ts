import type { Hole } from '../backdrop-values.js';

/**
 * Private reactive state of WarBackdrop shared with its feature modules.
 */
export interface BackdropInternals {
  hole: Hole | undefined;
  shownProgress: number | undefined;
  canCancel: boolean;
  failed: boolean;
  succeeded: boolean;
  liveText: string;
  pendingCount: number;
}
