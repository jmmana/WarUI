import type { WarBottomSheetDetent, WarBottomSheetSnapPoint } from './sheet-geometry.js';

export type WarBottomSheetState = 'closed' | 'opening' | 'open' | 'closing';

/**
 * Why the sheet opened or closed. Built-in values are `programmatic`, `initial`,
 * `trigger`, `escape`, `backdrop`, `button`, `drag`, `keyboard`, `history`,
 * `complete`; custom strings are preserved.
 */
export type WarBottomSheetReason = string;

export type WarBottomSheetBackdrop =
  '' | 'dim' | 'blur' | 'transparent' | 'none';

export type WarBottomSheetVariant =
  '' | 'default' | 'floating' | 'glass' | 'flush';

export type WarBottomSheetRadius = '' | 'none' | 'sm' | 'md' | 'lg' | 'xl';

export type WarBottomSheetPreset = '' | 'confirm' | 'menu' | 'details';

export interface WarBottomSheetOutcome {
  completed: boolean;
  cancelled: boolean;
  interrupted: boolean;
  reason: WarBottomSheetReason;
}

export interface WarBottomSheetResult {
  cancelled: boolean;
  value: unknown;
  getSessionId: number;
  reason: WarBottomSheetReason;
}

export interface WarBottomSheetSnapResult {
  ok: boolean;
  reason?: 'unknown' | 'disabled' | 'closed';
}

export interface WarBottomSheetAction {
  id: string;
  label: string;
  primary?: boolean;
  disabled?: boolean;
  /** Id of a form (anywhere in the document) this action submits. */
  form?: string;
}

export interface WarBottomSheetProfile {
  /** Smallest host width in pixels that selects this profile. */
  minWidth: number;
  snapPoints: string | WarBottomSheetSnapPoint[];
  initial?: string;
}

export interface WarBottomSheetInputProfile {
  enabled?: boolean;
  /** Pixels of travel before a drag starts. */
  slop?: number;
}

export type WarBottomSheetInputProfiles = Partial<
  Record<'mouse' | 'touch' | 'pen', WarBottomSheetInputProfile>
>;

export interface WarBottomSheetLifecycleDetail {
  reason: WarBottomSheetReason;
  /** Before-events only: delay the action; resolving `false` or rejecting cancels it. */
  waitUntil?: (promise: Promise<unknown>) => void;
}

export interface WarBottomSheetOpenChangeDetail {
  open: boolean;
  reason: WarBottomSheetReason;
}

export interface WarBottomSheetSnapDetail {
  id: string;
  getHeight: number;
}

export interface WarBottomSheetDragDetail {
  height: number;
  velocity: number;
  /** Detent the release leads to, `null` to dismiss. */
  isTarget: string | null;
}

export interface WarBottomSheetGeometryDetail {
  getDetents: WarBottomSheetDetent[];
}

export interface WarBottomSheetBoundaryDetail {
  atStart: boolean;
  atEnd: boolean;
}

export interface WarBottomSheetActionDetail {
  id: string;
}

export interface WarBottomSheetPanelDetail {
  panel: string;
  depth: number;
}

export interface WarBottomSheetErrorDetail {
  message: string;
}

export interface Gesture {
  pointer: number;
  type: 'mouse' | 'touch' | 'pen';
  x: number;
  y: number;
  from: number;
  height: number;
  /** `pending` until the slop is crossed. */
  mode: 'pending' | 'vertical' | 'horizontal';
  origin: 'handle' | 'body';
  path: EventTarget[];
  samples: { time: number; height: number }[];
}
