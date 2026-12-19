import { type WarToastHistoryOptions } from './toast-history.js';
import { type WarToastFormatters, type WarToastReadingRates } from './toast-i18n.js';
import { type WarToastAnnounceConfig } from './toast-announce.js';
import { type WarToastNotificationBridge } from './toast-native.js';
import { type WarToastSanitizer } from './toast-security.js';
import type { WarToastActionDuration, WarToastContentMode, WarToastOverflow, WarToastPauseSource, WarToastState, WarToastType } from './toast-store-types.js';
import type { WarToastClose, WarToastHandle, WarToastOptions, WarToastSnapshot } from './toast-store-options.js';

export interface WarToastClock {
  now(): number;
  setTimeout(run: () => void, ms: number): ReturnType<typeof setTimeout>;
  clearTimeout(handle: ReturnType<typeof setTimeout> | undefined): void;
  requestAnimationFrame?(run: (time: number) => void): number;
}

export type WarToastTimerEventType =
  'start' | 'pause' | 'resume' | 'reset' | 'timeout';

export interface WarToastTimerEvent {
  type: WarToastTimerEventType;
  id: string;
  remaining: number;
  at: number;
}

/** One step of the duration pipeline, recorded when `debugTiming` is on. */
export interface WarToastTimingStep {
  step:
    | 'requested'
    | 'type'
    | 'reading'
    | 'action'
    | 'scale'
    | 'reduced'
    | 'clamp'
    | 'final';
  value: number;
}

export interface WarToastRestoreConfig {
  enabled: boolean;
  storage: 'memory' | 'session' | 'local';
  storageKey: string;
  /** Saved toasts older than this are dropped; `0` keeps them. */
  maxAgeMs: number;
  /** Save every toast, not only those with `restore: true`. */
  all: boolean;
  onToastRestore?: (toast: WarToastRestoreRecord) => void;
}

/** What is stored for a toast: text and plain options only, never functions. */
export interface WarToastRestoreRecord {
  id: string;
  message: string;
  description?: string;
  type: string;
  /** Milliseconds left when saved; `null` for a toast that does not expire. */
  remaining: number | null;
  savedAt: number;
}

export interface WarToastTestMode {
  /** `instant` and `none` skip enter and exit animations. */
  animations: 'normal' | 'instant' | 'none';
  /** Force reduced motion, or follow the system. */
  reducedMotion: boolean | 'system';
}

export interface WarToastDebugToast {
  id: string;
  state: WarToastState;
  type: string;
  pauseReasons: WarToastPauseSource[];
  remaining: number | undefined;
}

export interface WarToastDebugState {
  id: string;
  toasts: WarToastDebugToast[];
  queued: number;
  timers: number;
  historyEntries: number;
  announcementsPending: number;
}

export interface WarToasterConfig {
  /** Accept renamed options (`timeout`, `closable`, ...) with a deprecation warning. */
  compat?: boolean;
  /** Warn about risky options such as inline `style` or `http:` links. */
  devWarnings?: boolean;
  /** Makes animations and motion predictable for tests. */
  testMode?: boolean | Partial<WarToastTestMode>;
  /** Words per minute and characters per second used by `duration: 'auto'`. */
  readingRates?: Partial<WarToastReadingRates>;
  /** Your own reading-time calculation for `duration: 'auto'`. */
  computeDuration?: (text: string, language: string) => number;
  /** Locale for formatters; the region sets it from the page. */
  locale?: string;
  /** Override any formatter, for example to route through your i18n library. */
  formatters?: Partial<WarToastFormatters>;
  /** Live-region queue: gaps, batching, severity prefix. Also `announce: { minIntervalMs, maxBatch, summaryTemplate }`. */
  announce?: Partial<WarToastAnnounceConfig> & {
    minIntervalMs?: number;
    maxBatch?: number;
    summaryTemplate?: string;
  };
  /** Bring saved toasts back after a remount, route change or reload. */
  restore?: Partial<WarToastRestoreConfig> | boolean;
  /** Send native browser notifications for toasts with `native: true`. */
  notificationBridge?: Partial<WarToastNotificationBridge>;
  /** Keep a log of dismissed toasts. `true` turns on the defaults. */
  history?: boolean | WarToastHistoryOptions;
  /** Default content mode. Text is never parsed as HTML. */
  contentMode: WarToastContentMode;
  sanitize?: WarToastSanitizer;
  /** Called when a custom sanitizer throws; the content is shown as text. */
  onSanitizeError?: (error: unknown) => void;
  /** URL schemes allowed in action links. */
  allowedUrlSchemes: readonly string[];
  /** Name of the Trusted Types policy used when parsing markup. */
  trustedTypesPolicyName?: string;
  /** Injectable timers. Defaults to the global ones. */
  clock?: WarToastClock;
  /** Called for every timer start, pause, resume, reset and timeout. */
  onTimer?: (event: WarToastTimerEvent) => void;
  /** Record the duration pipeline of each toast for `getTimingTrace()`. */
  debugTiming: boolean;
  /** `auto` follows prefers-reduced-motion. */
  reducedMotion: 'auto' | 'always' | 'never';
  /** Multiplies finite durations while reduced motion is active. */
  reducedMotionDurationMultiplier: number;
  defaultDuration: number;
  durationByType: Partial<Record<WarToastType, number>>;
  maxVisible: number;
  queueOverflow: WarToastOverflow;
  /** Milliseconds in which an equal `dedupeKey` counts as a duplicate. */
  dedupeWindow: number;
  /** Toasts per `groupId` from which they merge into one summary (0 disables). */
  groupThreshold: number;
  hookTimeout: number;
  enterDuration: number;
  exitDuration: number;
  /** Keep toasts queued until a `<war-toaster>` region mounts. */
  bufferBeforeMount: boolean;
  /** Shortest finite duration; `0` for no limit. */
  minDuration: number;
  /** Longest finite duration; `0` for no limit. */
  maxDuration: number;
  /** Words per minute added to default durations; `0` turns it off. */
  readingSpeed: number;
  /** Multiplies every finite duration, for a reader preference. */
  durationScale: number;
  /** What actions do to a duration that was not set on the toast. */
  actionDuration: WarToastActionDuration;
  /** Count from when the toast is shown or from when it is queued. */
  timerStart: 'visible' | 'enqueued';
  /** Toasts with at least this priority ignore `maxVisible`. */
  bypassPriority: number;
  /** Most toasts that may wait; the oldest waiting one is dropped. */
  maxQueued: number;
  /** Longest text kept, in characters; `0` keeps everything. */
  maxMessageLength: number;
  /** Remove bidirectional overrides and invisible characters from text. */
  normalizeText: boolean;
}

export interface WarToastDismissAllOptions {
  keepPersistent?: boolean;
  exclude?: readonly string[] | ((toast: WarToastSnapshot) => boolean);
  queuedOnly?: boolean;
  animate?: boolean;
}

export interface Item {
  snapshot: WarToastSnapshot;
  options: WarToastOptions;
  handle: WarToastHandle;
  resolve: (close: WarToastClose) => void;
  order: number;
  createdAt: number;
  timer?: ReturnType<typeof setTimeout>;
  phase?: ReturnType<typeof setTimeout>;
  startedAt: number;
  remaining: number;
  paused: Set<WarToastPauseSource>;
  close?: WarToastClose;
  vetting?: boolean;
  expiry?: ReturnType<typeof setTimeout>;
}

