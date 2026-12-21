
import { type WarTone } from '../../base/variants.js';
import { type WarBadgeFeature, type WarBadgeHealth } from './reliability.js';
import { BADGE_SIZES, BADGE_SHAPES, BADGE_RIBBONS, BADGE_RIBBON_STYLES, BADGE_OVERLAPS, BADGE_HOSTS, BADGE_CLEAR_ON, MOTIONS, TEXT_ALTERNATIVES, ANNOUNCE_LEVELS, FORMATS, WAR_BADGE_ICONS, STATUSES } from './badge-constants.js';

export type WarBadgeMotion = (typeof MOTIONS)[number];

export type WarBadgeTextAlternative = (typeof TEXT_ALTERNATIVES)[number];

export type WarBadgeAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

/** What went wrong last, and where. */
export interface WarBadgeErrorState {
  /** `render`, `formatter`, `update`, `async` or `feature:<name>`. */
  source: string;
  message: string;
  /** How many distinct faults were reported since the last `retry()`. */
  count: number;
}

/** Detail of the `war-error` event. */
export interface WarBadgeErrorDetail {
  source: string;
  error: unknown;
  recoverable: boolean;
}

/** One entry of `eventLog`. */
export interface WarBadgeLogEntry {
  type: string;
  at: number;
}

/** Render timing of the badge. */
export interface WarBadgePerf {
  renders: number;
  lastMs: number;
  maxMs: number;
  averageMs: number;
  budgetMs: number;
  overBudget: number;
  /** Synchronous layout reads (`getBoundingClientRect`) made by the badge. */
  layoutReads: number;
}

/** The complete state snapshot returned by `getState()`. */
export interface WarBadgeSnapshot {
  health: WarBadgeHealth;
  display: string;
  full: string;
  value: number | undefined;
  count: unknown;
  text: string;
  status: WarBadgeStatus | undefined;
  variant: WarBadgeVariant;
  disabled: boolean;
  dismissed: boolean;
  loading: boolean;
  paused: boolean;
  summarised: boolean;
  compact: boolean;
  partsReady: boolean;
  connected: boolean;
  error: WarBadgeErrorState | undefined;
  features: readonly WarBadgeFeature[];
  perf: WarBadgePerf;
}

/** The output of `diagnostics()`. Local only; never sent anywhere. */
export interface WarBadgeDiagnostics {
  perf: WarBadgePerf;
  events: readonly WarBadgeLogEntry[];
  warnings: readonly string[];
  state: WarBadgeSnapshot;
}

export interface ChangeSnapshot {
  text: string;
  status: string;
  variant: string;
  placement: string;
}

export type WarBadgeFormat = (typeof FORMATS)[number];

export type WarBadgeIcon = keyof typeof WAR_BADGE_ICONS;

export type WarBadgeTrend = 'up' | 'down' | 'flat';

/** Minimal observable contract accepted by `value` (no library required). */
export interface WarBadgeSubscribable {
  subscribe(observer: {
    next(value: unknown): void;
    error?(error: unknown): void;
  }): { unsubscribe(): void } | (() => void) | void;
}

/** What `value` may hold: a number, a promise, an async iterable or an observable. */
export type WarBadgeValue = unknown;

/** One entry of a data-driven badge list (`items`). */
export interface WarBadgeItem {
  /** Stable identity; duplicates and missing keys get a derived key. */
  key?: string | number;
  text?: string;
  value?: number;
  /** Accessible name when it differs from the visible text. */
  label?: string;
  variant?: string;
  selected?: boolean;
  disabled?: boolean;
  /** Hidden items are not rendered and do not count in the set size. */
  hidden?: boolean;
}

/** Exposed semantics of one list item (`itemStates`). */
export interface WarBadgeItemState {
  key: string;
  name: string;
  value: number | undefined;
  position: number;
  size: number;
  state: string;
  variant: string;
}

/** Splits text into user-perceived characters (wide glyphs and emoji stay whole). */
export type GraphemeSegmenter = {
  segment(input: string): Iterable<{ segment: string }>;
};

export interface ContentInfo {
  display: string;
  full: string;
  count: number | undefined;
  /** Spoken form (full unit and currency names, native digits) when it differs from `full`. */
  spoken?: string;
}

export type WarBadgeVariant = WarTone;

export type WarBadgeSize = (typeof BADGE_SIZES)[number];

export type WarBadgeShape = (typeof BADGE_SHAPES)[number];

export type WarBadgeStatus = keyof typeof STATUSES;

export type WarBadgeRibbon = (typeof BADGE_RIBBONS)[number];

export type WarBadgeRibbonStyle = (typeof BADGE_RIBBON_STYLES)[number];

/** Corner of the host (or of the viewport for `fixed`) the badge is anchored to. */
export type WarBadgePlacement = WarBadgeRibbon;

export type WarBadgeOverlap = (typeof BADGE_OVERLAPS)[number];

export type WarBadgeHost = (typeof BADGE_HOSTS)[number];

/** When a counter badge marks itself as read. */
export type WarBadgeClearOn = (typeof BADGE_CLEAR_ON)[number];

/** What changed a counter value; host-driven `value` changes emit no event. */
export type WarBadgeChangeReason =
  | 'increment'
  | 'decrement'
  | 'reset'
  | 'clear'
  | 'aggregate'
  | 'restore'
  | 'display';

export interface WarBadgeChangeDetail {
  value: number;
  previous: number;
  reason: WarBadgeChangeReason;
  /** Set with reason `display`: the parsed count, or `undefined` for text or nothing. */
  count?: number | undefined;
  /** Set with reason `display`: what is rendered. */
  display?: string;
  /** Set with reason `display`: the untruncated, uncapped value. */
  full?: string;
}

export interface WarBadgeClickDetail {
  /** `link` for a badge with `href`, otherwise `button`. */
  type: 'link' | 'button';
}

export interface WarBadgeDismissDetail {
  value: number | null;
}

/** Plain, privacy-safe payload of `war-interaction`: no element, text or timestamp. */
export interface WarBadgeInteractionDetail {
  action: 'click' | 'dismiss' | 'restore' | 'clear' | 'tooltip';
  value: number | null;
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
