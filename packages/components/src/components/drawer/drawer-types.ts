export type WarDrawerPlacement =
  'left' | 'right' | 'top' | 'bottom' | 'start' | 'end';

export type WarDrawerMode = 'temporary' | 'persistent' | 'permanent';

export type WarDrawerBackdrop = 'dimmed' | 'transparent' | 'none';

export type WarDrawerState = 'closed' | 'opening' | 'open' | 'closing';

/**
 * Why the drawer opened or closed. Built-in values are `escape`, `backdrop`,
 * `button`, `programmatic` and `initial`; custom strings are preserved.
 */
export type WarDrawerReason = string;

/** How an open non-modal drawer treats the page content next to it. */
export type WarDrawerContentBehavior = 'overlay' | 'push' | 'shrink' | 'reveal';

/** Modes by minimum viewport width, for example `{0:'temporary',900:'permanent'}`. */
export type WarDrawerModeMap = Record<number, WarDrawerMode>;

export interface WarDrawerMetrics {
  mode: WarDrawerMode;
  open: boolean;
  placement: 'left' | 'right' | 'top' | 'bottom';
  /** Rendered width (side drawers) or height, in pixels; 0 while closed. */
  size: number;
}

export type WarDrawerModeBasis = 'viewport' | 'container';

export interface WarDrawerModeDetail {
  previous: WarDrawerMode;
  mode: WarDrawerMode;
}

export interface WarDrawerOutcome {
  completed: boolean;
  cancelled: boolean;
  interrupted: boolean;
  reason: WarDrawerReason;
}

export interface WarDrawerResult {
  reason: WarDrawerReason;
  result: unknown;
}

export interface WarDrawerLifecycleDetail {
  reason: WarDrawerReason;
  result?: unknown;
  /** Before-events only: delay the action; resolving `false` or rejecting cancels it. */
  waitUntil?: (promise: Promise<unknown>) => void;
}

export interface WarDrawerOpenChangeDetail {
  open: boolean;
  reason: WarDrawerReason;
}

export interface WarDrawerStateDetail {
  previous: WarDrawerState;
  current: WarDrawerState;
}

export interface WarDrawerBackdropDetail {
  originalEvent: MouseEvent;
}

export interface WarDrawerSizeDetail {
  size: number;
}

export interface WarDrawerResizeDetail {
  /** CSS length now applied, for example `360px`. */
  size: string;
}

export interface WarDrawerSnapDetail {
  index: number;
  size: string;
}

/** Sizes by minimum viewport width in pixels, for example `{0:'100%',640:'24rem'}`. */
export type WarDrawerSizeMap = Record<number, string>;

export type Source = 'method' | 'user' | 'prop';
