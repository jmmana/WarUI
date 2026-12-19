import type { WarWindowBounds } from './window-geometry.js';

export type WarWindowState =
  'normal' | 'minimized' | 'maximized' | 'fullscreen';

export type WarWindowLayer = 'background' | 'normal' | 'top';

/** `user`, `programmatic`, or a custom reason such as `limit` or `parent`. */
export type WarWindowCause = string;

export type WarWindowArea = WarWindowBounds;

export interface WarWindowSnapshot extends WarWindowBounds {
  id: string;
  open: boolean;
  windowState: WarWindowState;
}

export interface WarWindowTemplate {
  heading?: string;
  subtitle?: string;
  icon?: string;
  width?: string;
  height?: string;
  x?: string;
  y?: string;
  modal?: boolean;
  resizable?: boolean;
  layer?: WarWindowLayer;
  singleton?: string;
  boundary?: 'viewport' | 'parent';
  id?: string;
  content?: string;
}

export interface WarWindowLifecycleDetail {
  cause: WarWindowCause;
  /** Before-events only: resolving `false` or rejecting cancels the change. */
  waitUntil?: (promise: Promise<unknown>) => void;
}

export interface WarWindowOpenChangeDetail {
  open: boolean;
  cause: WarWindowCause;
}

export interface WarWindowBoundsDetail extends WarWindowBounds {
  cause: WarWindowCause;
}

export interface WarWindowStateDetail {
  previous: WarWindowState;
  current: WarWindowState;
  cause: WarWindowCause;
}

export interface WarWindowChangeRequestDetail {
  open?: boolean;
  windowState?: WarWindowState;
  bounds?: WarWindowBounds;
  cause: WarWindowCause;
}

export interface WarWindowVisibilityDetail {
  visible: boolean;
}

export interface WarWindowTransferDetail {
  from: Element | null;
  to: Element;
}

export interface WarWindowLocaleDetail {
  locale: string;
  direction: 'ltr' | 'rtl';
}

export type WarWindowCommand =
  'close' | 'minimize' | 'maximize' | 'move' | 'next';

export interface WarWindowErrorDetail {
  error: unknown;
}

export interface WarWindowInteractionDetail {
  name: string;
}
