import type { WarElement } from '../../base/war-element.js';
import { BackToTopRingLog, type WarBackToTopLogEntry, type WarBackToTopErrorState, type WarBackToTopFeatureState, type WarBackToTopClock } from './back-to-top-reliability.js';
import type { Motion, MotionScroller } from './scroll-motion.js';
import type { WarBackToTopScrollResult } from './back-to-top-types.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { AvoidWatcher } from './placement.js';
import { DirectionTracker } from './appearance.js';
import type { WarBackToTop } from './war-back-to-top.js';

/** Private members of WarBackToTop that the split behavior classes reach through the host view. */
export interface BackToTopInternals {
  syncSchedule: () => void;
  readonly warnings: BackToTopRingLog<string>;
  readonly log: BackToTopRingLog<WarBackToTopLogEntry>;
  readonly stats: { renders: number; totalMs: number; lastMs: number; maxMs: number; overBudget: number; layoutReads: number; };
  pausedState: boolean;
  syncVisibility: (skipDelay?: boolean) => void;
  isHoldingFocus: boolean;
  active: Motion | undefined;
  unbind: (() => void) | undefined;
  closeObservers: () => void;
  instanceStyle: HTMLStyleElement | undefined;
  tooltipTimer: unknown;
  delayTimer: unknown;
  frame: number | undefined;
  view: Window | null;
  getAllMatches: (selector: string | undefined) => Element[];
  errorInfo: WarBackToTopErrorState | undefined;
  invalidValue: boolean;
  pendingFault: { source: string; error: unknown; } | undefined;
  faultCount: number;
  readonly features: Map<string, { loader: () => Promise<unknown>; state: WarBackToTopFeatureState; loads: number; promise?: Promise<void> | undefined; result?: unknown; }>;
  syncFeatures: () => void;
  featureStates: Record<string, WarBackToTopFeatureState>;
  isShownState: boolean;
  lastReason: "threshold" | "top" | "scroll-up" | "scroll-down" | "manual" | "page-length" | "footer" | "section" | "jump" | "container" | "responsive";
  ratio: number;
  isTooltipOpen: boolean;
  isConfirming: boolean;
  compact: boolean;
  partsReady: boolean;
  diagnosticsOn: boolean;
  emit: <T>(name: string, detail: T, options?: { cancelable?: boolean | undefined; }) => boolean;
  stopVisible: (() => void) | undefined;
  stopSize: (() => void) | undefined;
  lastSize: { width: number; height: number; } | undefined;
  readonly handleShortcut: (event: KeyboardEvent) => void;
  readonly handleRouteChange: () => void;
  readonly handleExportStart: () => void;
  readonly handleExportEnd: () => void;
  syncBindings: () => void;
  applyScroll: (trigger: "user" | "api", direction: "up" | "down") => Promise<WarBackToTopScrollResult>;
  handleSectionMove: (direction: "next" | "previous") => boolean;
  exporting: boolean;
  readonly localize: LocalizeController;
  readonly messages: Messages;
  getCurrentPosition: () => number;
  getMaxTop: (el: Element | null) => number;
  tracked: Element | null | undefined;
  changeSummary: string;
  announcement: string;
  readonly handleFocusIn: () => void;
  readonly handleFocusOut: () => void;
  closeTimers: () => void;
  readonly heldChanges: Map<PropertyKey, true>;
  activeClock: WarBackToTopClock;
  budget: number;
  handleFault: (source: string, error: unknown) => void;
  emitWarning: (message: string) => void;
  syncObservers: () => void;
  readonly avoider: AvoidWatcher;
  closeTooltip: () => void;
  hasConfirmationOpened: boolean;
  lastLocale: string | undefined;
  lastDirection: "ltr" | "rtl" | undefined;
  openTooltip: () => void;
  edgeOffset: string | undefined;
  layerValue: string | undefined;
  lift: number;
  isRuleHidden: boolean;
  isLayerSet: boolean;
  applyNonce: () => void;
  isHidden: (el: Element) => boolean;
  milestone: number;
  readonly tracker: DirectionTracker;
  handleKey: (event: KeyboardEvent) => void;
  hasJumped: boolean;
  stableHeight: number;
  syncLayout: () => void;
  syncProgress: (top: number, range: number) => void;
  edge: "top" | "bottom" | null;
  computeAvoidLift: () => number;
  syncVisualState: () => void;
  resolveElement: (value: unknown) => Element | null;
  getTop: (el: Element | null) => number;
  createScrollers: (container: Element | null, direction: "up" | "down", target: Element | null) => MotionScroller[];
  reducedMotion: boolean;
  applyBadgeScroll: () => boolean;
  sectionIndex: number;
  emitInteraction: (action: "scroll" | "badge" | "section-next" | "section-previous", source: "click" | "shortcut", direction: "up" | "down") => void;
  readonly instanceTooltipId: string;
  getTestId: (part: "badge" | "base" | "content" | "icon" | "label" | "percent" | "ring" | "spinner" | "tooltip" | "sectionControls" | "previousSection" | "nextSection" | "confirmation" | "confirm" | "cancel" | "empty" | "status" | "retry" | "stateMessage" | "featurePlaceholder") => string | undefined;
  readonly handlePointerEnter: () => void;
  readonly handlePointerLeave: () => void;
  readonly handleVisualFocus: () => void;
  readonly handleVisualBlur: () => void;
  readonly handleClick: () => void;
  hasLoadingFeature: boolean;
}

/** The public surface of WarBackToTop plus its private members. */
export type BackToTopHost = Pick<WarBackToTop, keyof WarBackToTop> & BackToTopInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getBackToTopHost(element: unknown): BackToTopHost {
  return element as BackToTopHost;
}

/** The back-to-top class of an element, for its static settings. */
export function getBackToTopClass(element: WarElement): typeof WarBackToTop {
  return element.constructor as typeof WarBackToTop;
}
