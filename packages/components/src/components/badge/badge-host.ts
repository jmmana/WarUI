import type { WarElement } from '../../base/war-element.js';
import type { PropertyValues } from 'lit';
import { RingLog, type WarBadgeClock, type WarBadgeFeatureState } from './reliability.js';
import type { WarBadgeLogEntry, ContentInfo, ChangeSnapshot, WarBadgeErrorState, WarBadgeTrend } from './badge-types.js';
import { Messages } from '@warlockcode/warui-core';
import { BadgeText } from './badge-locale.js';
import type { WarBadge } from './war-badge.js';

/** Private members of WarBadge that the split behavior classes reach through the host view. */
export interface BadgeInternals {
  readonly log: RingLog<WarBadgeLogEntry>;
  readonly warnings: RingLog<string>;
  language: string | undefined;
  customFill: { value: string; kind: "solid" | "gradient"; } | undefined;
  applyInteractionRules: (changed: PropertyValues) => void;
  readonly catalog: Messages;
  isLangOwned: boolean;
  readonly i18n: BadgeText;
  emitWarning: (message: string) => void;
  asyncSource: unknown;
  loadAsyncSource: () => void;
  asyncStatus: "idle" | "loading" | "ready" | "error";
  resolved: unknown;
  pendingOverflow: boolean | undefined;
  isOverflow: boolean;
  seen: number;
  emit: <T>(name: string, detail: T, options?: { cancelable?: boolean | undefined; }) => boolean;
  counterText: string | undefined;
  setAnnouncementTimer: (immediate: boolean) => void;
  syncContent: () => void;
  closeTimer: (handle: number | undefined) => void;
  popTimer: number | undefined;
  syncAnchoring: () => void;
  syncIntegration: () => void;
  closeObservers: () => void;
  syncObservers: () => void;
  isSlottedTooltip: boolean;
  isStateHovered: boolean;
  isStateFocused: boolean;
  visibleText: string;
  isSlottedIcon: boolean;
  internals: ElementInternals | undefined;
  isThemeApplied: boolean;
  customForeground: string | undefined;
  readonly baseVars: Set<string>;
  tipTimer: number | undefined;
  announceTimer: number | undefined;
  messageTimer: number | undefined;
  asyncToken: number;
  cancelAsync: (() => void) | undefined;
  closeAsyncSource: () => void;
  handleFault: (source: string, error: unknown) => void;
  slottedText: string;
  content: ContentInfo;
  getMessage: (key: string, values?: Record<string, string | number>) => string;
  formatDigits: (text: string) => string;
  isAsync: boolean;
  statusName: "error" | "online" | "busy" | "away" | "offline" | undefined;
  measured: boolean;
  measure: (n: number, long: boolean) => string;
  formatShownCount: (n: number) => string;
  formatDateText: (long: boolean) => string;
  autoDelta: number | undefined;
  dateValue: Date | undefined;
  lastCount: number | undefined;
  isEmpty: boolean;
  isOwnRole: boolean;
  labelText: string;
  lastSignature: string | undefined;
  reportedCount: number | undefined;
  createTimer: (callback: () => void, delay: number) => number;
  announced: string;
  isHovered: boolean;
  isFocused: boolean;
  isPinned: boolean;
  isDetailsDismissed: boolean;
  isTooltipOpen: boolean;
  readonly hostVars: Set<string>;
  emitContentChange: () => void;
  syncTheme: () => void;
  syncBaseVars: () => void;
  syncStates: () => void;
  computeContrast: () => void;
  hasBoundIntegration: boolean;
  focusable: boolean;
  baseline: ChangeSnapshot | undefined;
  getSnapshot: () => ChangeSnapshot;
  lastDescription: string | undefined;
  updateAnnouncement: (key: string, message: string) => void;
  isControl: boolean;
  getStatusText: (status: "error" | "online" | "busy" | "away" | "offline") => string;
  getCornerText: (corner: string) => string;
  placed: boolean;
  readonly pending: Map<string, string>;
  announcement: string;
  handleInteraction: (action: "click" | "dismiss" | "restore" | "clear" | "tooltip") => void;
  updateTooltip: () => void;
  isSlottedEmpty: boolean;
  readonly stats: { renders: number; totalMs: number; lastMs: number; maxMs: number; overBudget: number; layoutReads: number; };
  heldChanges: Map<PropertyKey, unknown>;
  activeClock: WarBadgeClock;
  isPartsReady: boolean;
  stopVisible: (() => void) | undefined;
  stopSize: (() => void) | undefined;
  lastSize: { width: number; height: number; } | undefined;
  isCompact: boolean;
  errorInfo: WarBadgeErrorState | undefined;
  isInvalid: boolean;
  baseContent: ContentInfo;
  hasNoContent: boolean;
  pendingFault: { source: string; error: unknown; } | undefined;
  faultCount: number;
  readonly features: Map<string, { loader: () => Promise<unknown>; state: WarBadgeFeatureState; loads: number; promise?: Promise<unknown> | undefined; result?: unknown; }>;
  featureStates: Record<string, WarBadgeFeatureState>;
  diagnosticsOn: boolean;
  lastGoodView: unknown;
  deltaInfo: { trend: WarBadgeTrend; text: string; label: string; } | undefined;
  suffixText: string;
  selfFocusable: boolean;
  getDetails: () => string[];
  readonly handleSlot: (event: Event) => void;
  iconGlyph: string;
  maxCharsValue: number;
  summarisedExact: string | undefined;
  isLink: boolean;
  readonly handleControlClick: (event: MouseEvent) => void;
  readonly handlePointerEnter: (event: Event) => void;
  readonly handlePointerLeave: () => void;
  readonly handleFocus: () => void;
  readonly handleBlur: () => void;
  readonly handleKeydown: (event: KeyboardEvent) => void;
  readonly handleDismissClick: (event: MouseEvent) => void;
}

/** The public surface of WarBadge plus its private members. */
export type BadgeHost = Pick<WarBadge, keyof WarBadge> & BadgeInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getBadgeHost(element: unknown): BadgeHost {
  return element as BadgeHost;
}

/** The badge class of an element, for its static settings. */
export function getBadgeClass(element: WarElement): typeof WarBadge {
  return element.constructor as typeof WarBadge;
}

/** The full badge element behind a base-class instance. */
export function getBadgeElement(element: WarElement): WarBadge {
  return element as unknown as WarBadge;
}
