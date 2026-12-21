import type { WarFabAction } from './fab-dial.js';
import { FAB_DENSITIES, FAB_THEMES } from './fab-theme.js';
import { FAB_SIZES, FAB_COLORS, TOOLTIP_PLACEMENTS } from './fab-constants.js';

export type WarFabSize = (typeof FAB_SIZES)[number];

export type WarFabColor = (typeof FAB_COLORS)[number];

export type WarFabTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

/** One line of the local diagnostics report. */
export interface WarFabDiagnostics {
  renders: number;
  lastRenderMs: number;
  warnings: string[];
}

/** Why the open state changed or was requested. */
export type WarFabOpenReason =
  | 'click'
  | 'hover'
  | 'focus'
  | 'blur'
  | 'keyboard'
  | 'escape'
  | 'select'
  | 'backdrop'
  | 'outside'
  | 'long-press';

/** What one screen context replaces while it is current. */
export interface WarFabContext {
  label?: string;
  icon?: string;
  actions?: readonly object[];
}

export type WarFabAnnounceLevel = 'off' | 'polite' | 'verbose';

export type WarFabTheme = (typeof FAB_THEMES)[number];

export type WarFabDensity = (typeof FAB_DENSITIES)[number];

export type WarFabMotion = 'auto' | 'reduce' | 'full';

export type WarFabTextAlternative = 'none' | 'hidden' | 'visible';

/** One key the FAB responds to. */
export interface WarFabKey {
  keys: string;
  action: string;
}

/** A plain snapshot of the FAB for tests and diagnostics. */
export interface WarFabState {
  label: string;
  open: boolean;
  disabled: boolean;
  busy: boolean;
  error: boolean;
  permission: 'allowed' | 'denied' | 'pending';
  context: string;
  actions: string[];
}

/** Detail of the cancelable `war-open-change` event: the requested open state. */
export interface WarFabOpenChangeDetail {
  open: boolean;
  reason: WarFabOpenReason;
}

/** Detail of the cancelable `war-action` event. */
export interface WarFabActionDetail {
  id: string;
  label: string;
  /** The action object exactly as passed in `actions`. */
  action: WarFabAction;
}

/** Detail of the cancelable `war-click` event. */
export interface WarFabClickDetail {
  href: string | undefined;
}

/** Detail of `war-visibility-change`: the FAB was hidden or shown by a placement rule. */
export interface WarFabVisibilityChangeDetail {
  visible: boolean;
  reason: 'scroll' | 'route' | 'responsive' | 'embedded';
}

/** Detail of `war-collapse-change`: the extended label collapsed or expanded while scrolling. */
export interface WarFabCollapseChangeDetail {
  collapsed: boolean;
}

/** Detail of `war-avoid-change`: extra bottom offset (px) applied to clear footers and bars. */
export interface WarFabAvoidChangeDetail {
  inset: number;
}

/** Detail of `war-move`: the FAB was dragged or moved with the keyboard (px from the area's top-left). */
export interface WarFabMoveDetail {
  x: number;
  y: number;
  reason: 'drag' | 'keyboard';
}

export interface Snapshot {
  label: string;
  badge: string;
  progress: number | undefined;
  actions: string[];
}
