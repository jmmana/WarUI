import { applyCompat } from './toast-deprecations.js';
import { warnToast } from './toast-warnings.js';
import {
  plainText,
  WarToastHistory,
  type WarToastHistoryOptions,
  type WarToastHistoryEntry,
  type WarToastHistoryFilter,
} from './toast-history.js';
import {
  createToastFormatters,
  readingTime,
  type WarToastFormatters,
  type WarToastReadingRates,
} from './toast-i18n.js';
import {
  composeAnnouncement,
  WarToastAnnouncer,
  type WarToastAnnounceConfig,
} from './toast-announce.js';
import {
  bridgeDefaults,
  notifyNative,
  type WarToastNotificationBridge,
} from './toast-native.js';
import {
  DEFAULT_SCHEMES,
  isSafeUrl,
  sanitizeHtml,
  type WarToastSanitizer,
} from './toast-security.js';

/** A built-in type or one added with `registerType()`. */
export type WarToastTypeName = WarToastType | (string & {});
export type WarToastContentMode = 'text' | 'html';
export type WarToastSecurityEventType =
  | 'sanitized'
  | 'sanitize-missing'
  | 'sanitize-error'
  | 'blocked-url'
  | 'deprecated';
export interface WarToastSecurityEvent {
  type: WarToastSecurityEventType;
  /** Removed pieces, the error or the blocked URL. */
  detail: unknown;
  id?: string;
}

export type WarToastType =
  'neutral' | 'info' | 'success' | 'warning' | 'error' | 'loading';
export type WarToastState =
  'queued' | 'entering' | 'visible' | 'paused' | 'exiting' | 'removed';
export type WarToastDismissReason =
  | 'timeout'
  | 'user'
  | 'api'
  | 'action'
  | 'overflow'
  | 'group'
  | 'dismiss-all'
  | 'cancelled'
  | 'unmount'
  | (string & {});
/** Each event name with the payload its listeners get. */
export type WarToastEventMap = Record<WarToastEventName, WarToastEvent>;

export type WarToastEventName =
  | 'queued'
  | 'entering'
  | 'visible'
  | 'paused'
  | 'resumed'
  | 'exiting'
  | 'removed'
  | 'updated'
  | 'deduplicated'
  | 'action';
/** Plain text is never parsed as HTML; pass a Node for rich content. */
export type WarToastContent = string | Node;
export type WarToastDedupeStrategy = 'ignore' | 'replace' | 'count';
export type WarToastOverflow = 'queue' | 'drop-oldest' | 'drop-newest';
export type WarToastPauseSource = 'api' | 'hover' | 'focus' | 'page' | 'blur';
/** What happens to the toast after an action runs. */
export type WarToastActionDismiss = 'always' | 'never' | 'after-resolve';
export type WarToastCloseButton = 'always' | 'auto' | 'hover' | 'never';
export type WarToastActionDuration = 'none' | 'extend' | 'persistent';
export type WarToastVariant = 'filled' | 'subtle' | 'outlined';
export type WarToastTitleTag =
  'div' | 'strong' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface WarToastTypeDefinition {
  /** Custom properties for this type; `tone` is the accent colour. */
  tokens?: Record<string, string>;
  icon?: string;
  politeness?: 'polite' | 'assertive';
  /** Default duration in milliseconds; `0` or `Infinity` stays until closed. */
  duration?: number;
  /** Variants this type supports; informational for pickers. */
  appearances?: readonly WarToastVariant[];
}

const customTypes = new Map<string, WarToastTypeDefinition>();

/** Adds a semantic type that works like the built-in ones. */
export function registerType(
  name: string,
  definition: WarToastTypeDefinition,
): void {
  if (TYPES.includes(name as WarToastType)) {
    warnToast(
      'WT-W012',
      `"${name}" is a built-in type and cannot be replaced.`,
    );
    return;
  }
  customTypes.set(name, Object.freeze({ ...definition }));
}

export function unregisterType(name: string): boolean {
  return customTypes.delete(name);
}

export function getRegisteredTypes(): readonly string[] {
  return [...customTypes.keys()];
}

function tokenStyle(tokens: Record<string, string> | undefined): string {
  if (!tokens) return '';
  return Object.entries(tokens)
    .filter(([, value]) => !/[;{}]/.test(value))
    .map(
      ([key, value]) =>
        `${key === 'tone' ? '--tone' : key.startsWith('--') ? key : `--${key}`}:${value}`,
    )
    .join(';');
}

const TYPES: readonly WarToastType[] = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'loading',
];

function clampProgress(value: number | null | undefined) {
  if (value === undefined || value === null || Number.isNaN(value))
    return value === null ? null : undefined;
  return Math.min(100, Math.max(0, value));
}

const warnedTypes = new Set<string>();

/** Case-insensitive; an unknown type falls back to `neutral` with one warning. */
function normalizeType(value: unknown): WarToastTypeName {
  if (value === undefined || value === null || value === '') return 'neutral';
  const key = typeof value === 'string' ? value : '';
  const found = TYPES.find((t) => t === key.toLowerCase());
  if (found) return found;
  if (customTypes.has(key)) return key;
  if (!warnedTypes.has(key || typeof value)) {
    warnedTypes.add(key || typeof value);
    warnToast(
      'WT-W001',
      `Unknown toast type "${key || typeof value}"; using "neutral".`,
    );
  }
  return 'neutral';
}

/** What a render function or template receives. */
export interface WarToastRenderContext<TData = unknown> {
  toast: WarToastSnapshot;
  data: TData;
  type: WarToastTypeName;
  state: WarToastState;
  remainingMs: number;
  paused: boolean;
  ids: { root: string; title: string; description: string };
  titleId: string;
  /** Number, currency, date, list, unit and relative-time formatting in the toast locale. */
  formatters: WarToastFormatters;
  dismiss(reason?: string): boolean;
  update(patch: WarToastPatch): boolean;
  pauseTimer(): void;
  resumeTimer(): void;
  runAction(id: string): void;
  /** Attributes a headless root needs: role, aria-atomic and the toast id. */
  getRootProps(): Record<string, string>;
  getCloseProps(): Record<string, string>;
}

/** Returns the content to show; a string is text, never HTML. */
export type WarToastRenderer<TData = unknown> = (
  context: WarToastRenderContext<TData>,
) => Node | string | null | undefined;

export interface WarToastActionHelpers {
  /** Makes your own element behave like a built-in action button. */
  bindAction(element: HTMLElement, actionId: string): () => void;
  /** Attributes for your own element: type, data-action, aria-keyshortcuts. */
  getActionProps(actionId: string): Record<string, string>;
}

export type WarToastActionsRenderer = (
  context: WarToastRenderContext,
  helpers: WarToastActionHelpers,
) => Node | null | undefined;

const templates = new Map<string, WarToastRenderer>();

/** Names a render function so `template: 'name'` can reuse it. */
export function registerTemplate(
  name: string,
  renderer: WarToastRenderer,
): void {
  templates.set(name, renderer);
}

export function unregisterTemplate(name: string): boolean {
  return templates.delete(name);
}

export function getTemplate(name: string): WarToastRenderer | undefined {
  return templates.get(name);
}

export interface WarToastAction {
  id: string;
  label: string;
  /**
   * Return a reason to close with it, or `false` to keep the toast open. A
   * promise makes the button busy until it settles; a rejection offers Retry.
   */
  onClick?: (
    toast: WarToastSnapshot,
  ) => string | false | void | Promise<unknown>;
  variant?: 'primary' | 'secondary' | 'danger';
  dismiss?: WarToastActionDismiss;
  /** Label while the promise returned by `onClick` is pending. */
  loadingLabel?: string;
  /** Ask for a second click; a string replaces the confirm label. */
  confirm?: boolean | string;
  /** Renders a link. Only `allowedUrlSchemes` and relative URLs are kept. */
  href?: string;
  /** Key that runs the action while focus is inside the toast. */
  key?: string;
}

export interface WarToastInput {
  label: string;
  placeholder?: string;
  submitLabel?: string;
  /** Quick replies shown as chips. */
  suggestions?: readonly string[];
  /** `submit` sends a chip at once; `prefill` puts it in the field. */
  suggestionMode?: 'submit' | 'prefill';
  /** Return an error message to keep the toast open. */
  validate?: (value: string) => string | void;
  onSubmit: (value: string, toast: WarToastSnapshot) => void;
}

export interface WarToastHookContext {
  toast: WarToastSnapshot;
  reason?: WarToastDismissReason;
  preventDefault(): void;
}

export interface WarToastOptions {
  id?: string;
  type?: WarToastTypeName;
  description?: WarToastContent;
  /** Replaces the text with what this returns; the frame stays. */
  render?: WarToastRenderer;
  /** `render` becomes the whole toast; the toast keeps timing, swipe and announcements. */
  headless?: boolean;
  /** Name of a template from `registerTemplate()`, or a render function. */
  template?: string | WarToastRenderer;
  /** Your own action area, built with the helpers. */
  renderActions?: WarToastActionsRenderer;
  /** Content above the text and below it. */
  header?: WarToastContent;
  footer?: WarToastContent;
  /** Flip the icon in right-to-left text. `auto` flips arrows and undo only. */
  iconMirror?: 'auto' | 'always' | 'never';
  /** Marks a custom icon as directional for `iconMirror: 'auto'`. */
  iconDirectional?: boolean;
  /** Direction of the text only; the controls follow `chromeDir`. */
  contentDir?: 'ltr' | 'rtl' | 'auto';
  chromeDir?: 'ltr' | 'rtl' | 'auto';
  writingMode?: 'inherit' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  textOrientation?: 'mixed' | 'upright' | 'sideways';
  /** When the thing the toast reports happened; shown as a relative time. */
  timestamp?: number | Date;
  showRelativeTime?: boolean;
  relativeTimeStyle?: 'long' | 'short' | 'narrow';
  /** Replaces the spoken text; the visual content stays as it is. */
  announceText?: string;
  /** Also send a native notification. Needs `notificationBridge`. */
  native?: boolean;
  /** Never expires and is saved for `restoreToasts()`. */
  persistent?: boolean;
  /** Save this toast for `restoreToasts()`. */
  restore?: boolean;
  /** `false` keeps this toast out of the history. */
  history?: boolean;
  /** Change or drop this toast's history entry; return `null` to skip it. */
  historyRedact?: (entry: WarToastHistoryEntry) => WarToastHistoryEntry | null;
  /** Never written to storage; cleared with the history. */
  sensitive?: boolean;
  /** Other tabs dismiss this toast too (needs `history.sync`). */
  syncDismiss?: boolean;
  /** `html` passes string content through the allowlist sanitizer. */
  contentMode?: WarToastContentMode;
  /** Your sanitizer for `html` mode; `null` is refused and shows text. */
  sanitize?: WarToastSanitizer | null;
  /** Milliseconds. `0` or `Infinity` keeps the toast until it is dismissed; `'auto'` uses the reading time of the text. */
  duration?: number | 'auto';
  /** `null` hides the icon; a string or Node replaces it. */
  icon?: WarToastContent | null;
  action?: WarToastAction;
  /** More actions, shown after `action`. */
  actions?: readonly WarToastAction[];
  /** Your own value, passed back to callbacks on the snapshot. */
  data?: unknown;
  input?: WarToastInput;
  closeButton?: WarToastCloseButton;
  /** Click on the toast body closes it with reason `click`. */
  dismissOnClick?: boolean;
  /** Overrides the role picked from the type. */
  politeness?: 'polite' | 'assertive';
  /** `alertdialog` moves focus to the first action. */
  role?: 'alertdialog';
  closeLabel?: string;
  /** `filled` (default), `subtle` tint or `outlined` border only. */
  variant?: WarToastVariant;
  /** Element used for the title; only the semantics change. */
  titleTag?: WarToastTitleTag;
  /** Image URL or Node shown before the text. */
  avatar?: string | Node;
  /** Clamp the description to this many lines (1 to 6). */
  lines?: number;
  /** Adds a Show more / Show less control for clamped text. */
  expandable?: boolean;
  /** Determinate task progress from 0 to 100; `null` removes the bar. */
  progressValue?: number | null;
  /** Text direction of this toast; defaults to the page. */
  dir?: 'ltr' | 'rtl' | 'auto';
  /** Language of this toast, for mixed-language pages. */
  lang?: string;
  className?: string;
  /** Inline CSS, for example token overrides. */
  style?: string;
  /** Aborting it dismisses the toast with reason `aborted`. */
  signal?: AbortSignal;
  /** On `update()`: `keep` leaves the time left, `reset` starts again. */
  timer?: 'reset' | 'keep';
  group?: string | readonly string[];
  groupId?: string;
  persist?: 'none' | 'navigation' | 'session';
  routeScope?: string;
  namespace?: string;
  priority?: number;
  dedupeKey?: string;
  dedupeStrategy?: WarToastDedupeStrategy;
  resetTimer?: boolean;
  onEnter?: (event: WarToastEvent) => void;
  onVisible?: (event: WarToastEvent) => void;
  onExit?: (event: WarToastEvent) => void;
  onRemoved?: (event: WarToastEvent) => void;
  beforeShow?: (
    context: WarToastHookContext,
  ) => void | WarToastPatch | Promise<void | WarToastPatch>;
  beforeDismiss?: (
    context: WarToastHookContext,
  ) => void | boolean | Promise<void | boolean>;
}

export type WarToastPatch = Partial<WarToastOptions> & {
  message?: WarToastContent;
};

export interface WarToastSnapshot {
  readonly id: string;
  readonly message: WarToastContent;
  readonly description?: WarToastContent;
  readonly iconMirror?: 'auto' | 'always' | 'never';
  readonly iconDirectional?: boolean;
  readonly contentDir?: 'ltr' | 'rtl' | 'auto';
  readonly chromeDir?: 'ltr' | 'rtl' | 'auto';
  readonly writingMode?: WarToastOptions['writingMode'];
  readonly textOrientation?: WarToastOptions['textOrientation'];
  readonly timestamp?: number;
  readonly showRelativeTime?: boolean;
  readonly relativeTimeStyle?: 'long' | 'short' | 'narrow';
  readonly render?: WarToastRenderer;
  readonly headless?: boolean;
  readonly renderActions?: WarToastActionsRenderer;
  readonly header?: WarToastContent;
  readonly footer?: WarToastContent;
  readonly type: WarToastTypeName;
  readonly state: WarToastState;
  readonly duration: number;
  readonly icon?: WarToastContent | null;
  readonly action?: WarToastAction;
  readonly actions?: readonly WarToastAction[];
  readonly data?: unknown;
  readonly input?: WarToastInput;
  readonly closeButton?: WarToastCloseButton;
  readonly dismissOnClick?: boolean;
  readonly politeness?: 'polite' | 'assertive';
  readonly role?: 'alertdialog';
  readonly closeLabel?: string;
  readonly variant?: WarToastVariant;
  readonly titleTag?: WarToastTitleTag;
  readonly avatar?: string | Node;
  readonly lines?: number;
  readonly expandable?: boolean;
  readonly progressValue?: number | null;
  readonly dir?: 'ltr' | 'rtl' | 'auto';
  readonly lang?: string;
  readonly className?: string;
  readonly style?: string;
  readonly groups: readonly string[];
  /** Toasts sharing a `groupId` collapse into one summary once `groupThreshold` is reached. */
  readonly groupId?: string;
  /** Whether the toast survives route changes: `none` closes it on navigation. */
  readonly persist?: 'none' | 'navigation' | 'session';
  /** Route prefix the toast belongs to; leaving it closes the toast. */
  readonly routeScope?: string;
  /** Micro-frontend that raised the toast. */
  readonly namespace?: string;
  readonly priority: number;
  readonly count: number;
}

export interface WarToastEvent {
  name: WarToastEventName;
  id: string;
  from: WarToastState;
  to: WarToastState;
  reason?: WarToastDismissReason;
  timestamp: number;
  snapshot: WarToastSnapshot;
  previous?: WarToastSnapshot;
  dedupeKey?: string;
  strategy?: WarToastDedupeStrategy;
  /** For `action` events: the id of the action that ran. */
  actionId?: string;
}

export interface WarToastClose {
  reason: WarToastDismissReason;
  data?: unknown;
}

export interface WarToastHandle {
  readonly id: string;
  readonly state: WarToastState;
  readonly count: number;
  readonly closed: Promise<WarToastClose>;
  update(patch: WarToastPatch): boolean;
  dismiss(options?: WarToastClose): boolean;
  isActive(): boolean;
}

export interface WarToastPromiseMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((reason: unknown) => string);
  cancelled?: string;
  finally?: () => void;
}

export interface WarToastPromiseOptions extends WarToastOptions {
  signal?: AbortSignal;
  /** Shows a Cancel action while the promise is pending. */
  cancellable?: boolean;
  cancelLabel?: string;
}

/** Timer source for a toaster; swap it for a virtual one in tests. */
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

interface Item {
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

const defaults: WarToasterConfig = {
  defaultDuration: 4000,
  durationByType: {},
  maxVisible: 5,
  queueOverflow: 'queue',
  dedupeWindow: 5000,
  groupThreshold: 0,
  hookTimeout: 3000,
  enterDuration: 150,
  exitDuration: 150,
  bufferBeforeMount: true,
  minDuration: 0,
  maxDuration: 0,
  readingSpeed: 0,
  durationScale: 1,
  actionDuration: 'none',
  timerStart: 'visible',
  bypassPriority: Infinity,
  maxQueued: Infinity,
  maxMessageLength: 0,
  normalizeText: true,
  debugTiming: false,
  contentMode: 'text',
  allowedUrlSchemes: DEFAULT_SCHEMES,
  reducedMotion: 'never',
  reducedMotionDurationMultiplier: 1,
};

// Bidi embeddings/overrides/isolates, zero-width and other invisible format characters.
const INVISIBLE =
  /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;

/** Strips invisible and bidirectional control characters, then trims to a length. */
export function cleanToastText(
  text: WarToastContent,
  config: Pick<WarToasterConfig, 'maxMessageLength' | 'normalizeText'>,
): WarToastContent {
  if (typeof text !== 'string') return text;
  let result = config.normalizeText ? text.replace(INVISIBLE, '') : text;
  const max = config.maxMessageLength;
  if (max > 0 && result.length > max) {
    // Cut on a code point so an emoji is never split in half.
    result = `${[...result].slice(0, Math.max(0, max - 1)).join('')}…`;
  }
  return result;
}

/** Maps a close reason to one of the documented history reasons. */
function historyReason(reason: WarToastDismissReason): string {
  if (['click', 'escape'].includes(reason)) return 'user';
  if (
    [
      'timeout',
      'user',
      'action',
      'swipe',
      'synced',
      'native-fallback',
    ].includes(reason)
  )
    return reason;
  return 'programmatic';
}

const memoryRestore = new Map<string, string>();

const systemClock: WarToastClock = {
  now: () => Date.now(),
  setTimeout: (run, ms) => setTimeout(run, ms),
  clearTimeout: (handle) => clearTimeout(handle),
};

const instances = new Map<string, ToasterStore>();
let sequence = 0;

function groupsOf(group: WarToastOptions['group']): readonly string[] {
  if (group === undefined) return [];
  return Object.freeze(typeof group === 'string' ? [group] : [...group]);
}

class ToasterStore {
  readonly config: WarToasterConfig;
  private items = new Map<string, Item>();
  private listeners = new Map<string, Set<(event: WarToastEvent) => void>>();
  private subscribers = new Set<() => void>();
  private snapshot: readonly WarToastSnapshot[] = Object.freeze([]);
  private dirty = false;
  private notifying = false;
  private blocked = false;
  private mounts = 0;
  private order = 0;
  private pausedAll = new Set<WarToastPauseSource>();
  private held = false;

  constructor(
    readonly id: string,
    config: Partial<WarToasterConfig>,
  ) {
    this.config = { ...defaults, ...config };
    this.history = new WarToastHistory(() => this.clock);
    this.announcer = new WarToastAnnouncer(() => this.clock);
    this.applyAnnounce(config.announce);
    this.history.onRemoteDismiss((key) =>
      this.dismiss(key, { reason: 'synced' }),
    );
    if (config.history !== undefined) this.history.configure(config.history);
    if (config.restore) this.restoreToasts();
  }

  readonly history: WarToastHistory;
  readonly announcer: WarToastAnnouncer;

  private applyAnnounce(input: WarToasterConfig['announce']): void {
    if (!input) return;
    const { minIntervalMs, maxBatch, summaryTemplate, ...rest } = input;
    this.announcer.configure({
      ...rest,
      ...(minIntervalMs !== undefined && { minAnnounceGap: minIntervalMs }),
      ...(maxBatch !== undefined && { batchThreshold: maxBatch }),
      ...(summaryTemplate !== undefined && { batchTemplate: summaryTemplate }),
    });
  }

  /** Speaks a message through the live regions without showing a toast. */
  announce(text: string, politeness: 'polite' | 'assertive' = 'polite'): void {
    this.announcer.announce(text, politeness);
  }

  getHistory(filter?: WarToastHistoryFilter): WarToastHistoryEntry[] {
    return this.history.get(filter);
  }

  getEntry(id: string): WarToastHistoryEntry | undefined {
    return this.history.getEntry(id);
  }

  subscribeHistory(
    listener: Parameters<WarToastHistory['subscribe']>[0],
  ): () => void {
    return this.history.subscribe(listener);
  }

  getUnreadCount(): number {
    return this.history.unreadCount;
  }

  markRead(ids: string | readonly string[]): number {
    return this.history.markRead(ids);
  }

  markUnread(ids: string | readonly string[]): number {
    return this.history.markUnread(ids);
  }

  markAllRead(): number {
    return this.history.markAllRead();
  }

  clearHistory(filter?: WarToastHistoryFilter): number {
    return this.history.clear(filter);
  }

  removeEntry(id: string): boolean {
    return this.history.remove(id);
  }

  private announceToast(item: Item): void {
    const snapshot = item.snapshot;
    const politeness =
      snapshot.politeness ??
      (snapshot.type === 'error' ? 'assertive' : 'polite');
    this.announcer.announce(
      composeAnnouncement(
        { ...snapshot, announceText: item.options.announceText },
        this.announcer.config,
      ),
      politeness,
      snapshot.id,
    );
  }

  private restored = false;
  private leaving = false;

  private restoreConfig(): WarToastRestoreConfig | undefined {
    const input = this.config.restore;
    if (!input) return undefined;
    return {
      enabled: true,
      storage: 'memory',
      storageKey: `war-toast-restore:${this.id}`,
      maxAgeMs: 0,
      all: false,
      ...(input === true ? {} : input),
    };
  }

  private restoreStore(
    config: WarToastRestoreConfig,
  ): Pick<Storage, 'getItem' | 'setItem'> {
    try {
      if (config.storage === 'session') return globalThis.sessionStorage;
      if (config.storage === 'local') return globalThis.localStorage;
    } catch {
      // Storage blocked: fall back to memory below.
    }
    return {
      getItem: (key) => memoryRestore.get(key) ?? null,
      setItem: (key, value) => void memoryRestore.set(key, value),
    };
  }

  /** Writes the toasts that should survive a remount. Plain data only. */
  private saveRestorable(): void {
    const config = this.restoreConfig();
    if (!config?.enabled || this.leaving) return;
    const records: WarToastRestoreRecord[] = [];
    for (const item of this.items.values()) {
      if (!config.all && !item.options.restore && !item.options.persistent)
        continue;
      if (item.options.sensitive) continue;
      const left = this.getRemaining(item.snapshot.id) ?? item.remaining;
      records.push({
        id: item.snapshot.id,
        message: plainText(item.snapshot.message) ?? '',
        description: plainText(item.snapshot.description),
        type: item.snapshot.type,
        remaining: Number.isFinite(left) ? left : null,
        savedAt: this.clock.now(),
      });
    }
    try {
      this.restoreStore(config).setItem(
        config.storageKey,
        JSON.stringify(records),
      );
    } catch (error) {
      warnToast('WT-W011', `could not save toasts (${String(error)}).`);
    }
  }

  /** Shows the saved toasts again with the time they had left. Returns how many. */
  restoreToasts(): number {
    const config = this.restoreConfig();
    if (!config?.enabled || this.restored) return 0;
    this.restored = true;
    let records: WarToastRestoreRecord[] = [];
    try {
      records = JSON.parse(
        this.restoreStore(config).getItem(config.storageKey) ?? '[]',
      ) as WarToastRestoreRecord[];
    } catch {
      records = [];
    }
    let count = 0;
    const now = this.clock.now();
    for (const record of records) {
      const age = now - record.savedAt;
      if (config.maxAgeMs > 0 && age > config.maxAgeMs) continue;
      const left =
        record.remaining === null ? Infinity : record.remaining - age;
      if (left <= 0 || this.items.has(record.id)) continue;
      this.show(record.message, {
        id: record.id,
        type: record.type,
        description: record.description,
        duration: Number.isFinite(left) ? left : 0,
        restore: true,
      });
      config.onToastRestore?.(record);
      count++;
    }
    return count;
  }

  /** Sends a native notification when asked; may keep the toast out of the page. */
  private nativeBridge(
    snapshot: WarToastSnapshot,
    options: WarToastOptions,
    id: string,
  ): void {
    const bridge = this.config.notificationBridge;
    if (!options.native || !bridge?.enabled) return;
    const rules = { ...bridgeDefaults, ...bridge };
    const result = notifyNative(snapshot, rules);
    if (result === 'fallback' && rules.fallback === 'history-only') {
      this.remove(id, { reason: 'native-fallback' });
    }
  }

  private securityListeners = new Set<(event: WarToastSecurityEvent) => void>();

  /** Listen for sanitizer and URL decisions. Returns the unsubscribe function. */
  onSecurity(listener: (event: WarToastSecurityEvent) => void): () => void {
    this.securityListeners.add(listener);
    return () => this.securityListeners.delete(listener);
  }

  private secure(
    type: WarToastSecurityEventType,
    detail: unknown,
    id?: string,
  ): void {
    for (const listener of this.securityListeners)
      try {
        listener({ type, detail, id });
      } catch (error) {
        warnToast('WT-W011', `a security listener failed (${String(error)}).`);
      }
  }

  /** Turns string content into safe nodes when `contentMode` is `html`. */
  private prepare(
    content: WarToastContent,
    options: WarToastOptions,
  ): WarToastContent {
    const mode = options.contentMode ?? this.config.contentMode;
    if (mode !== 'html' || typeof content !== 'string') return content;
    const custom =
      options.sanitize !== undefined ? options.sanitize : this.config.sanitize;
    if (custom === null) {
      this.secure('sanitize-missing', content, options.id);
      warnToast('WT-W004', 'html mode needs a sanitizer; showing text.');
      return content;
    }
    try {
      let markup = content;
      if (custom) {
        const output = custom(content);
        if (typeof output !== 'string') {
          if (!(output instanceof Node))
            throw new TypeError('a sanitizer returns a string or a Node');
          return output;
        }
        markup = output;
      }
      const { node, removed } = sanitizeHtml(markup, {
        trustedTypesPolicyName: this.config.trustedTypesPolicyName,
        allowedSchemes: this.config.allowedUrlSchemes,
      });
      if (removed.length) this.secure('sanitized', removed, options.id);
      return node;
    } catch (error) {
      this.secure('sanitize-error', error, options.id);
      this.config.onSanitizeError?.(error);
      warnToast(
        'WT-W010',
        `the sanitizer failed (${String(error)}); showing text.`,
      );
      return content;
    }
  }

  private auditOptions(options: WarToastOptions): void {
    if (options.style)
      warnToast('WT-S001', 'the "style" option writes inline styles.');
    if (options.contentMode === 'html' && options.sanitize)
      warnToast('WT-S002', 'a custom sanitizer is in use.');
    for (const action of [options.action, ...(options.actions ?? [])])
      if (action?.href?.toLowerCase().startsWith('http:'))
        warnToast('WT-S003', `the action link "${action.href}" is not https.`);
  }

  private rendererFor(options: WarToastPatch): WarToastRenderer | undefined {
    if (options.render) return options.render;
    const template = options.template;
    if (typeof template === 'function') return template;
    if (typeof template === 'string') {
      const found = templates.get(template);
      if (!found) warnToast('WT-W006', `no template named \"${template}\".`);
      return found;
    }
    return undefined;
  }

  /** Drops `href` values whose scheme is not allowed. */
  private vetActions(options: WarToastPatch): WarToastPatch {
    const vet = (action: WarToastAction | undefined) => {
      if (
        !action?.href ||
        isSafeUrl(action.href, this.config.allowedUrlSchemes)
      )
        return action;
      this.secure('blocked-url', action.href, options.id);
      warnToast('WT-W005', `blocked the action link \"${action.href}\".`);
      return { ...action, href: undefined };
    };
    if (!options.action && !options.actions) return options;
    const next = { ...options };
    if (options.action) next.action = vet(options.action);
    if (options.actions) next.actions = options.actions.map((a) => vet(a)!);
    return next;
  }

  private traces = new Map<string, WarToastTimingStep[]>();
  private lastTrace: WarToastTimingStep[] = [];

  get clock(): WarToastClock {
    return this.config.clock ?? systemClock;
  }

  /** Formatters for the configured locale, with your overrides applied. */
  get formatters(): WarToastFormatters {
    return createToastFormatters(
      this.config.locale ?? 'en',
      this.config.formatters,
    );
  }

  /** True when reduced motion is forced or the user prefers it. */
  isReducedMotion(): boolean {
    const test = this.testMode();
    if (test && test.reducedMotion !== 'system') return test.reducedMotion;
    const mode = this.config.reducedMotion;
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** Duration pipeline of a toast; empty unless `debugTiming` is on. */
  getTimingTrace(id: string): readonly WarToastTimingStep[] {
    return this.traces.get(id) ?? [];
  }

  private testMode(): WarToastTestMode | undefined {
    const input = this.config.testMode;
    if (!input) return undefined;
    return {
      animations: 'instant',
      reducedMotion: 'system',
      ...(input === true ? {} : input),
    };
  }

  private motionDelay(ms: number): number {
    const test = this.testMode();
    if (test && test.animations !== 'normal') return 0;
    return this.isReducedMotion() ? 0 : ms;
  }

  /** What is on screen, what is waiting and how many timers are running. */
  getDebugState(): WarToastDebugState {
    let timers = 0;
    const toasts: WarToastDebugToast[] = [];
    for (const item of this.items.values()) {
      timers += [item.timer, item.phase, item.expiry].filter(
        (t) => t !== undefined,
      ).length;
      toasts.push({
        id: item.snapshot.id,
        state: item.snapshot.state,
        type: item.snapshot.type,
        pauseReasons: [...item.paused],
        remaining: this.getRemaining(item.snapshot.id),
      });
    }
    return {
      id: this.id,
      toasts,
      queued: toasts.filter((t) => t.state === 'queued').length,
      timers,
      historyEntries: this.history.get().length,
      announcementsPending: this.announcer.pending,
    };
  }

  private timer(type: WarToastTimerEventType, item: Item): void {
    this.config.onTimer?.({
      type,
      id: item.snapshot.id,
      remaining: item.remaining,
      at: this.clock.now(),
    });
  }

  configure(config: Partial<WarToasterConfig>): void {
    Object.assign(this.config, config);
    if (config.history !== undefined) this.history.configure(config.history);
    this.applyAnnounce(config.announce);
    if (config.restore) this.restoreToasts();
    this.promote();
  }

  /** Called by a region element; returns the unmount callback. */
  mount(): () => void {
    this.mounts++;
    this.promote();
    return () => {
      this.mounts--;
    };
  }

  show(
    message: WarToastContent,
    options: WarToastOptions = {},
  ): WarToastHandle {
    if (this.config.compat) {
      const result = applyCompat(options as object, (entry) => {
        warnToast(
          entry.code,
          `"${entry.old}" is deprecated since ${entry.since}; use "${entry.replacement}".`,
        );
        this.secure('deprecated', entry.old, options.id);
      });
      options = result.options;
    }
    if (this.config.devWarnings) this.auditOptions(options);
    options = this.vetActions(options);
    message = this.prepare(cleanToastText(message, this.config), options);
    if (options.description !== undefined)
      options = {
        ...options,
        description: this.prepare(
          cleanToastText(options.description, this.config),
          options,
        ),
      };
    const existing = options.id ? this.items.get(options.id) : undefined;
    if (existing) {
      this.upsert(existing, { ...options, message });
      return existing.handle;
    }
    const duplicate = options.id ? undefined : this.duplicateOf(options);
    if (duplicate) {
      const strategy = options.dedupeStrategy ?? 'ignore';
      if (strategy === 'replace')
        this.upsert(duplicate, { ...options, message });
      if (strategy === 'count') {
        duplicate.snapshot = Object.freeze({
          ...duplicate.snapshot,
          count: duplicate.snapshot.count + 1,
        });
        this.restart(duplicate);
        this.changed();
      }
      this.fire('deduplicated', duplicate, duplicate.snapshot.state, {
        dedupeKey: options.dedupeKey,
        strategy,
      });
      return duplicate.handle;
    }

    let id = options.id;
    while (!id) {
      const next = `war-toast-${++sequence}`;
      if (!this.items.has(next)) id = next;
    }
    const type = normalizeType(options.type);
    const definition = customTypes.get(type);
    let resolve!: (close: WarToastClose) => void;
    const closed = new Promise<WarToastClose>((done) => (resolve = done));
    const snapshot: WarToastSnapshot = Object.freeze({
      id,
      message,
      description: options.description,
      iconMirror: options.iconMirror,
      iconDirectional: options.iconDirectional,
      contentDir: options.contentDir,
      chromeDir: options.chromeDir,
      writingMode: options.writingMode,
      textOrientation: options.textOrientation,
      timestamp:
        options.timestamp === undefined ? undefined : Number(options.timestamp),
      showRelativeTime: options.showRelativeTime,
      relativeTimeStyle: options.relativeTimeStyle,
      render: this.rendererFor(options),
      headless: options.headless,
      renderActions: options.renderActions,
      header: options.header,
      footer: options.footer,
      type,
      state: 'queued',
      duration: this.durationFor(type, options, message),
      icon: options.icon ?? definition?.icon,
      action: options.action,
      actions: options.actions,
      data: options.data,
      input: options.input,
      closeButton: options.closeButton,
      dismissOnClick: options.dismissOnClick,
      politeness: options.politeness ?? definition?.politeness,
      role: options.role,
      closeLabel: options.closeLabel,
      variant: options.variant,
      titleTag: options.titleTag,
      avatar: options.avatar,
      lines: options.lines,
      expandable: options.expandable,
      progressValue: clampProgress(options.progressValue),
      dir: options.dir,
      lang: options.lang,
      className: options.className,
      style:
        [tokenStyle(definition?.tokens), options.style]
          .filter(Boolean)
          .join(';') || undefined,
      groups: groupsOf(options.group),
      groupId: options.groupId,
      persist: options.persist,
      routeScope: options.routeScope,
      namespace: options.namespace,
      priority: options.priority ?? 0,
      count: 1,
    });
    if (this.config.debugTiming) this.traces.set(id, this.lastTrace);
    const item: Item = {
      snapshot,
      options,
      resolve,
      order: ++this.order,
      createdAt: this.clock.now(),
      startedAt: 0,
      remaining: snapshot.duration,
      paused: new Set(this.pausedAll),
      handle: undefined as unknown as WarToastHandle,
    };
    const key = id;
    const current = () => (this.items.get(key) === item ? item : undefined);
    item.handle = {
      id,
      closed,
      get state() {
        return item.snapshot.state;
      },
      get count() {
        return item.snapshot.count;
      },
      update: (patch) => (current() ? this.update(key, patch) : false),
      dismiss: (close) => (current() ? this.dismiss(key, close) : false),
      isActive: () => current() !== undefined,
    };
    this.items.set(id, item);
    this.fire('queued', item, 'queued');
    this.changed();
    this.promote();
    const waiting = [...this.items.values()].filter(
      (other) => other.snapshot.state === 'queued',
    );
    for (const old of waiting.slice(
      0,
      Math.max(0, waiting.length - this.config.maxQueued),
    ))
      this.remove(old.snapshot.id, { reason: 'overflow' });
    this.nativeBridge(snapshot, options, id);
    this.saveRestorable();
    const { signal } = options;
    if (signal) {
      const abort = () => item.handle.dismiss({ reason: 'aborted' });
      if (signal.aborted) abort();
      else {
        signal.addEventListener('abort', abort, { once: true });
        void closed.then(() => signal.removeEventListener('abort', abort));
      }
    }
    if (
      this.config.timerStart === 'enqueued' &&
      item.snapshot.state === 'queued' &&
      Number.isFinite(item.remaining)
    )
      item.expiry = this.clock.setTimeout(() => {
        if (item.snapshot.state === 'queued')
          this.remove(key, { reason: 'timeout' });
      }, item.remaining);
    return item.handle;
  }

  update(id: string, patch: WarToastPatch): boolean {
    const item = this.items.get(id);
    if (!item) return false;
    patch = this.vetActions({ ...patch, id });
    delete patch.id;
    const mode = { ...item.options, ...patch };
    if (typeof patch.message === 'string')
      patch = { ...patch, message: this.prepare(patch.message, mode) };
    if (typeof patch.description === 'string')
      patch = { ...patch, description: this.prepare(patch.description, mode) };
    const previous = item.snapshot;
    const type = patch.type ? normalizeType(patch.type) : previous.type;
    const retime = patch.duration !== undefined || type !== previous.type;
    item.options = { ...item.options, ...patch };
    const next: WarToastSnapshot = {
      ...previous,
      type,
      message: patch.message ?? previous.message,
      description:
        'description' in patch ? patch.description : previous.description,
      icon: 'icon' in patch ? patch.icon : previous.icon,
      action: 'action' in patch ? patch.action : previous.action,
      groups: 'group' in patch ? groupsOf(patch.group) : previous.groups,
      groupId: 'groupId' in patch ? patch.groupId : previous.groupId,
      persist: 'persist' in patch ? patch.persist : previous.persist,
      routeScope:
        'routeScope' in patch ? patch.routeScope : previous.routeScope,
      namespace: 'namespace' in patch ? patch.namespace : previous.namespace,
      priority: patch.priority ?? previous.priority,
      actions: 'actions' in patch ? patch.actions : previous.actions,
      data: 'data' in patch ? patch.data : previous.data,
      iconMirror: patch.iconMirror ?? previous.iconMirror,
      iconDirectional: patch.iconDirectional ?? previous.iconDirectional,
      contentDir: patch.contentDir ?? previous.contentDir,
      chromeDir: patch.chromeDir ?? previous.chromeDir,
      writingMode: patch.writingMode ?? previous.writingMode,
      textOrientation: patch.textOrientation ?? previous.textOrientation,
      timestamp:
        'timestamp' in patch
          ? patch.timestamp === undefined
            ? undefined
            : Number(patch.timestamp)
          : previous.timestamp,
      showRelativeTime: patch.showRelativeTime ?? previous.showRelativeTime,
      relativeTimeStyle: patch.relativeTimeStyle ?? previous.relativeTimeStyle,
      render:
        'render' in patch || 'template' in patch
          ? this.rendererFor(patch)
          : previous.render,
      headless: patch.headless ?? previous.headless,
      renderActions: patch.renderActions ?? previous.renderActions,
      header: 'header' in patch ? patch.header : previous.header,
      footer: 'footer' in patch ? patch.footer : previous.footer,
      input: 'input' in patch ? patch.input : previous.input,
      closeButton: patch.closeButton ?? previous.closeButton,
      dismissOnClick: patch.dismissOnClick ?? previous.dismissOnClick,
      politeness: patch.politeness ?? previous.politeness,
      role: patch.role ?? previous.role,
      closeLabel: patch.closeLabel ?? previous.closeLabel,
      variant: patch.variant ?? previous.variant,
      titleTag: patch.titleTag ?? previous.titleTag,
      avatar: 'avatar' in patch ? patch.avatar : previous.avatar,
      lines: 'lines' in patch ? patch.lines : previous.lines,
      expandable: patch.expandable ?? previous.expandable,
      progressValue:
        'progressValue' in patch
          ? clampProgress(patch.progressValue)
          : previous.progressValue,
      dir: patch.dir ?? previous.dir,
      lang: patch.lang ?? previous.lang,
      className: patch.className ?? previous.className,
      style: patch.style ?? previous.style,
      duration: retime
        ? this.durationFor(
            type,
            item.options,
            patch.message ?? previous.message,
          )
        : previous.duration,
    };
    item.snapshot = Object.freeze(next);
    if (patch.timer === 'reset' || (retime && patch.timer !== 'keep'))
      this.restart(item);
    this.fire('updated', item, next.state, { previous });
    this.changed();
    return true;
  }

  dismiss(id: string, close: Partial<WarToastClose> = {}): boolean {
    const item = this.items.get(id);
    if (!item) return false;
    const result = { reason: close.reason ?? 'api', data: close.data };
    if (item.snapshot.state === 'exiting' || item.vetting) return true;
    const hook = item.options.beforeDismiss;
    if (!hook) this.exit(item, result);
    else {
      item.vetting = true;
      this.runHook(item, hook, result.reason, (value, vetoed) => {
        item.vetting = false;
        if (!vetoed && value !== false && this.items.get(id) === item)
          this.exit(item, result);
      });
    }
    return true;
  }

  /** Removes immediately; `beforeDismiss` is told but cannot veto. */
  remove(id: string, close: Partial<WarToastClose> = {}): boolean {
    const item = this.items.get(id);
    if (!item) return false;
    const reason = close.reason ?? item.close?.reason ?? 'api';
    void item.options.beforeDismiss?.({
      toast: item.snapshot,
      reason,
      preventDefault: () => {},
    });
    this.destroyItem(item, { reason, data: close.data ?? item.close?.data });
    return true;
  }

  dismissGroup(
    group: string,
    options: { reason?: WarToastDismissReason } = {},
  ): number {
    return this.bulk(this.getAll({ group }), (toast) =>
      toast.state === 'queued'
        ? this.remove(toast.id, { reason: options.reason ?? 'group' })
        : this.dismiss(toast.id, { reason: options.reason ?? 'group' }),
    );
  }

  updateGroup(group: string, patch: WarToastPatch): number {
    return this.getAll({ group }).filter((t) => this.update(t.id, patch))
      .length;
  }

  dismissAll(options: WarToastDismissAllOptions = {}): number {
    const { exclude, keepPersistent, queuedOnly, animate = true } = options;
    const targets = this.getAll().filter((toast) => {
      if (queuedOnly && toast.state !== 'queued') return false;
      if (keepPersistent && !Number.isFinite(toast.duration)) return false;
      if (typeof exclude === 'function') return !exclude(toast);
      return !exclude?.includes(toast.id);
    });
    return this.bulk(targets, (toast) => {
      const close = { reason: 'dismiss-all' };
      return !animate || toast.state === 'queued'
        ? this.remove(toast.id, close)
        : this.dismiss(toast.id, close);
    });
  }

  pause(id?: string, source: WarToastPauseSource = 'api'): void {
    if (id === undefined) this.pausedAll.add(source);
    for (const item of this.targets(id)) {
      item.paused.add(source);
      if (item.snapshot.state !== 'visible') continue;
      this.stopTimer(item);
      this.timer('pause', item);
      this.move(item, 'paused', 'paused');
    }
  }

  resume(id?: string, source: WarToastPauseSource = 'api'): void {
    if (id === undefined) this.pausedAll.delete(source);
    for (const item of this.targets(id)) {
      item.paused.delete(source);
      if (item.paused.size || item.snapshot.state !== 'paused') continue;
      this.move(item, 'visible', 'resumed');
      this.startTimer(item, 'resume');
    }
  }

  /** Give a toast more time. */
  extend(id: string, ms: number): boolean {
    const item = this.items.get(id);
    if (!item || !Number.isFinite(item.remaining)) return false;
    const running = item.timer !== undefined;
    this.stopTimer(item);
    item.remaining += ms;
    item.snapshot = Object.freeze({
      ...item.snapshot,
      duration: item.snapshot.duration + ms,
    });
    if (running) this.startTimer(item);
    this.changed();
    return true;
  }

  /** Why the countdown of a toast is stopped. */
  getPauseReasons(id: string): WarToastPauseSource[] {
    return [...(this.items.get(id)?.paused ?? [])];
  }

  /** Stop showing queued toasts until `resumeQueue()`. */
  pauseQueue(): void {
    this.held = true;
  }

  resumeQueue(): void {
    this.held = false;
    this.promote();
  }

  /** Milliseconds left before auto-dismiss. */
  getRemaining(id: string): number | undefined {
    const item = this.items.get(id);
    if (!item) return undefined;
    return item.timer === undefined
      ? item.remaining
      : Math.max(0, item.remaining - (this.clock.now() - item.startedAt));
  }

  getState(id: string): WarToastState | undefined {
    return this.items.get(id)?.snapshot.state;
  }

  isActive(id: string): boolean {
    return this.items.has(id);
  }

  getAll(filter: { group?: string } = {}): WarToastSnapshot[] {
    const all = [...this.items.values()].map((item) => item.snapshot);
    const { group } = filter;
    return group === undefined
      ? all
      : all.filter((toast) => toast.groups.includes(group));
  }

  find(
    predicate: (toast: WarToastSnapshot) => boolean,
  ): WarToastSnapshot | undefined {
    return this.getAll().find(predicate);
  }

  /** Waiting toasts in the order they will be shown. */
  getQueue(): WarToastSnapshot[] {
    return this.queued().map((item) => item.snapshot);
  }

  getSnapshot(): readonly WarToastSnapshot[] {
    if (this.dirty) {
      this.dirty = false;
      this.snapshot = Object.freeze(this.getAll());
    }
    return this.snapshot;
  }

  subscribe(listener: () => void): () => void {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }

  /** Like `on`, but runs once. */
  once<K extends WarToastEventName>(
    name: K,
    listener: (event: WarToastEventMap[K]) => void,
  ): () => void {
    const off = this.on(name, (event) => {
      off();
      listener(event);
    });
    return off;
  }

  /** Called with the close reason when any toast is removed. */
  onDismissed(
    listener: (
      event: WarToastEvent & { reason: WarToastDismissReason },
    ) => void,
  ): () => void {
    return this.on('removed', (event) =>
      listener({ ...event, reason: event.reason ?? 'api' }),
    );
  }

  /** Called when a toast action runs. */
  onAction(
    listener: (event: WarToastEvent & { actionId: string }) => void,
  ): () => void {
    return this.on('action', (event) =>
      listener({ ...event, actionId: event.actionId ?? '' }),
    );
  }

  /** Tells listeners an action ran. Regions call this; it changes nothing else. */
  notifyAction(id: string, actionId: string): void {
    const item = this.items.get(id);
    if (item) this.fire('action', item, item.snapshot.state, { actionId });
  }

  on<K extends WarToastEventName>(
    name: K,
    listener: (event: WarToastEventMap[K]) => void,
  ): () => void {
    const set = this.listeners.get(name) ?? new Set();
    this.listeners.set(name, set.add(listener));
    return () => this.off(name, listener);
  }

  off<K extends WarToastEventName>(
    name: K,
    listener: (event: WarToastEventMap[K]) => void,
  ): void {
    this.listeners.get(name)?.delete(listener);
  }

  promise<T>(
    input: Promise<T> | ((signal: AbortSignal) => Promise<T>),
    messages: WarToastPromiseMessages<T>,
    options: WarToastPromiseOptions = {},
  ): { handle: WarToastHandle; unwrap: () => Promise<T> } {
    const { signal, cancellable, cancelLabel, ...rest } = options;
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    else signal?.addEventListener('abort', abort, { once: true });
    const source =
      typeof input === 'function' ? input(controller.signal) : input;
    const work = new Promise<T>((resolve, reject) => {
      const cancel = () =>
        reject(new DOMException('The toast was cancelled', 'AbortError'));
      if (controller.signal.aborted) cancel();
      else controller.signal.addEventListener('abort', cancel, { once: true });
      source.then(resolve, reject);
    });
    const handle = this.show(messages.loading, {
      ...rest,
      type: 'loading',
      action: cancellable
        ? {
            id: 'cancel',
            label: cancelLabel ?? 'Cancel',
            onClick: () => {
              abort();
              return false;
            },
          }
        : rest.action,
    });
    const settle = (type: WarToastType, message: string) => {
      handle.update({
        type,
        message,
        duration: rest.duration,
        action: rest.action,
      });
      messages.finally?.();
    };
    work.then(
      (value) => {
        const { success } = messages;
        settle(
          'success',
          typeof success === 'function' ? success(value) : success,
        );
      },
      (reason: unknown) => {
        const { error, cancelled } = messages;
        if ((reason as Error | undefined)?.name === 'AbortError')
          settle('neutral', cancelled ?? 'Cancelled');
        else
          settle('error', typeof error === 'function' ? error(reason) : error);
      },
    );
    return { handle, unwrap: () => work };
  }

  /** Removes every toast and listener, then forgets this instance. */
  destroy(): void {
    this.leaving = true;
    for (const item of [...this.items.values()])
      this.remove(item.snapshot.id, { reason: 'unmount' });
    this.listeners.clear();
    this.subscribers.clear();
    this.history.destroy();
    this.announcer.flush();
    instances.delete(this.id);
  }

  private bulk(
    toasts: readonly WarToastSnapshot[],
    close: (toast: WarToastSnapshot) => boolean,
  ): number {
    const blocked = this.blocked;
    this.blocked = true;
    let count = 0;
    try {
      for (const toast of toasts) if (close(toast)) count++;
    } finally {
      this.blocked = blocked;
    }
    this.promote();
    return count;
  }

  private targets(id?: string): Item[] {
    if (id === undefined) return [...this.items.values()];
    const item = this.items.get(id);
    return item ? [item] : [];
  }

  private durationFor(
    type: WarToastTypeName,
    options: WarToastOptions,
    message: WarToastContent,
  ): number {
    const { duration } = options;
    const { readingSpeed, actionDuration, durationScale } = this.config;
    const trace: WarToastTimingStep[] = [];
    const note = (step: WarToastTimingStep['step'], value: number) => {
      if (this.config.debugTiming) trace.push({ step, value });
    };
    note('requested', typeof duration === 'number' ? duration : Number.NaN);
    let fallback =
      this.config.durationByType[type as WarToastType] ??
      customTypes.get(type)?.duration ??
      (type === 'loading' ? Infinity : this.config.defaultDuration);
    note('type', fallback);
    if (readingSpeed > 0) {
      const text = [message, options.description]
        .map((part) =>
          typeof part === 'string' ? part : (part?.textContent ?? ''),
        )
        .join(' ');
      const words = text.split(/\s+/).filter(Boolean).length;
      fallback += Math.round((words * 60000) / readingSpeed);
      note('reading', fallback);
    }
    if (options.action || options.actions?.length || options.input) {
      if (actionDuration === 'persistent') fallback = Infinity;
      if (actionDuration === 'extend') fallback += 5000;
      note('action', fallback);
    }
    let value: number;
    if (options.persistent) value = Infinity;
    else if (duration === 'auto') {
      const text = [message, options.description]
        .map((part) =>
          typeof part === 'string' ? part : (part?.textContent ?? ''),
        )
        .join(' ');
      const language = options.lang ?? this.config.locale ?? 'en';
      const reading = this.config.computeDuration
        ? this.config.computeDuration(text, language)
        : readingTime(text, this.config.readingRates);
      value = Math.max(reading + 1500, 2000);
      note('reading', value);
    } else value = duration ?? fallback;
    if (Number.isNaN(value) || value < 0) {
      warnToast('WT-W002', `invalid duration ${value}; using the default.`);
      value = fallback;
    }
    if (value === 0 || !Number.isFinite(value)) return Infinity;
    const { minDuration, maxDuration } = this.config;
    value *= durationScale > 0 ? durationScale : 1;
    note('scale', value);
    const slower = this.config.reducedMotionDurationMultiplier;
    if (slower > 0 && slower !== 1 && this.isReducedMotion()) {
      value *= slower;
      note('reduced', value);
    }
    if (minDuration > 0) value = Math.max(value, minDuration);
    if (maxDuration > 0) value = Math.min(value, maxDuration);
    note('clamp', value);
    note('final', Math.round(value));
    this.lastTrace = trace;
    return Math.round(value);
  }

  private duplicateOf(options: WarToastOptions): Item | undefined {
    if (!options.dedupeKey) return undefined;
    const since = this.clock.now() - this.config.dedupeWindow;
    return [...this.items.values()].find(
      (item) =>
        item.options.dedupeKey === options.dedupeKey &&
        item.snapshot.state !== 'exiting' &&
        item.createdAt >= since,
    );
  }

  private upsert(item: Item, patch: WarToastPatch): void {
    if (item.snapshot.state === 'exiting') {
      this.clock.clearTimeout(item.phase);
      item.close = undefined;
      this.move(item, 'visible', 'visible');
    }
    this.update(item.snapshot.id, patch);
    if (patch.resetTimer !== false) this.restart(item);
  }

  private queued(): Item[] {
    return [...this.items.values()]
      .filter((item) => item.snapshot.state === 'queued')
      .sort(
        (a, b) =>
          b.snapshot.priority - a.snapshot.priority || a.order - b.order,
      );
  }

  /** Visible slots: a merged group counts once, however many members it has. */
  private slotCount(list: readonly Item[]): number {
    const threshold = this.config.groupThreshold;
    if (threshold <= 0) return list.length;
    const counts = new Map<string, number>();
    for (const entry of list) {
      const id = entry.snapshot.groupId;
      if (id !== undefined) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    let slots = 0;
    const seen = new Set<string>();
    for (const entry of list) {
      const id = entry.snapshot.groupId;
      if (id !== undefined && (counts.get(id) ?? 0) >= threshold) {
        if (seen.has(id)) continue;
        seen.add(id);
      }
      slots += 1;
    }
    return slots;
  }

  /** True when entering would add a member to an already merged group. */
  private joinsGroupSlot(item: Item, shown: readonly Item[]): boolean {
    const threshold = this.config.groupThreshold;
    const id = item.snapshot.groupId;
    if (threshold <= 0 || id === undefined) return false;
    return (
      shown.filter((other) => other.snapshot.groupId === id).length + 1 >
        threshold - 1 && shown.some((other) => other.snapshot.groupId === id)
    );
  }

  private promote(): void {
    if (
      this.blocked ||
      this.held ||
      (this.config.bufferBeforeMount && !this.mounts)
    )
      return;
    for (const item of this.queued()) {
      if (item.snapshot.state !== 'queued' || item.vetting) continue;
      const shown = [...this.items.values()].filter(
        (other) => other.snapshot.state !== 'queued',
      );
      const leaving = shown.filter(
        (other) => other.snapshot.state === 'exiting',
      );
      const joinsGroup = this.joinsGroupSlot(item, shown);
      const bypass =
        item.snapshot.priority >= this.config.bypassPriority || joinsGroup;
      if (
        !bypass &&
        this.slotCount(shown) - this.slotCount(leaving) >=
          this.config.maxVisible
      ) {
        if (this.config.queueOverflow === 'drop-newest') {
          this.remove(item.snapshot.id, { reason: 'overflow' });
          continue;
        }
        if (this.config.queueOverflow === 'drop-oldest') {
          const oldest = shown.find(
            (other) =>
              other.snapshot.state !== 'exiting' &&
              Number.isFinite(other.snapshot.duration),
          );
          if (oldest) {
            this.remove(oldest.snapshot.id, { reason: 'overflow' });
            this.promote();
          }
        }
        return;
      }
      if (!bypass && this.slotCount(shown) >= this.config.maxVisible) return;
      this.enter(item);
    }
  }

  private enter(item: Item): void {
    const go = () => {
      if (this.items.get(item.snapshot.id) !== item) return;
      if (item.expiry !== undefined) {
        this.clock.clearTimeout(item.expiry);
        item.expiry = undefined;
        item.remaining = Math.max(
          0,
          item.remaining - (this.clock.now() - item.createdAt),
        );
      }
      this.move(item, 'entering', 'entering');
      item.options.onEnter?.(this.event('entering', item, 'queued'));
      this.after(item, this.motionDelay(this.config.enterDuration), () => {
        this.move(item, 'visible', 'visible');
        this.announceToast(item);
        item.options.onVisible?.(this.event('visible', item, 'entering'));
        if (item.paused.size) this.move(item, 'paused', 'paused');
        else this.startTimer(item);
      });
    };
    const hook = item.options.beforeShow;
    if (!hook) return go();
    item.vetting = true;
    this.runHook(item, hook, undefined, (patch, vetoed) => {
      item.vetting = false;
      if (vetoed) {
        this.remove(item.snapshot.id, { reason: 'cancelled' });
        return;
      }
      if (patch) this.update(item.snapshot.id, patch);
      go();
    });
  }

  private runHook<T>(
    item: Item,
    hook: (context: WarToastHookContext) => T | Promise<T>,
    reason: WarToastDismissReason | undefined,
    done: (value: T | undefined, vetoed: boolean) => void,
  ): void {
    let vetoed = false;
    let settled = false;
    const finish = (value: T | undefined) => {
      if (settled) return;
      settled = true;
      this.clock.clearTimeout(timeout);
      done(value, vetoed);
    };
    const fail = (error: unknown) => {
      warnToast('WT-W003', `a hook failed (${String(error)}); continuing.`);
      finish(undefined);
    };
    const timeout = this.clock.setTimeout(
      () => fail('timeout'),
      this.config.hookTimeout,
    );
    try {
      const result = hook({
        toast: item.snapshot,
        reason,
        preventDefault: () => {
          vetoed = true;
        },
      });
      if (result instanceof Promise) result.then(finish, fail);
      else finish(result);
    } catch (error) {
      fail(error);
    }
  }

  private after(item: Item, delay: number, run: () => void): void {
    this.clock.clearTimeout(item.phase);
    if (delay <= 0) run();
    else item.phase = this.clock.setTimeout(run, delay);
  }

  private startTimer(item: Item, kind: WarToastTimerEventType = 'start'): void {
    this.stopTimer(item);
    if (!Number.isFinite(item.remaining)) return;
    item.startedAt = this.clock.now();
    this.timer(kind, item);
    item.timer = this.clock.setTimeout(() => {
      item.timer = undefined;
      item.remaining = 0;
      this.timer('timeout', item);
      this.dismiss(item.snapshot.id, { reason: 'timeout' });
    }, item.remaining);
  }

  private stopTimer(item: Item): void {
    if (item.timer === undefined) return;
    this.clock.clearTimeout(item.timer);
    item.timer = undefined;
    item.remaining = Math.max(
      0,
      item.remaining - (this.clock.now() - item.startedAt),
    );
  }

  private restart(item: Item): void {
    const running = item.snapshot.state === 'visible';
    this.stopTimer(item);
    item.remaining = item.snapshot.duration;
    if (running) this.startTimer(item, 'reset');
  }

  private exit(item: Item, close: WarToastClose): void {
    if (item.snapshot.state === 'queued') return this.destroyItem(item, close);
    this.stopTimer(item);
    item.close = close;
    if (item.options.syncDismiss && close.reason !== 'synced')
      this.history.broadcastDismiss(item.snapshot.id);
    const from = item.snapshot.state;
    this.move(item, 'exiting', 'exiting', close.reason);
    item.options.onExit?.(this.event('exiting', item, from));
    this.after(item, this.motionDelay(this.config.exitDuration), () =>
      this.destroyItem(item, close),
    );
  }

  private destroyItem(item: Item, close: WarToastClose): void {
    this.stopTimer(item);
    this.clock.clearTimeout(item.phase);
    this.clock.clearTimeout(item.expiry);
    const from = item.snapshot.state;
    if (from !== 'queued')
      this.history.record(item.snapshot, historyReason(close.reason), {
        history: item.options.history,
        redact: item.options.historyRedact,
        sensitive: item.options.sensitive,
      });
    this.items.delete(item.snapshot.id);
    this.saveRestorable();
    this.traces.delete(item.snapshot.id);
    this.move(item, 'removed', 'removed', close.reason);
    item.options.onRemoved?.(this.event('removed', item, from));
    item.resolve(close);
    this.promote();
  }

  private move(
    item: Item,
    state: WarToastState,
    name: WarToastEventName,
    reason?: WarToastDismissReason,
  ): void {
    const from = item.snapshot.state;
    item.snapshot = Object.freeze({ ...item.snapshot, state });
    this.fire(name, item, from, { reason });
    this.changed();
  }

  private event(
    name: WarToastEventName,
    item: Item,
    from: WarToastState,
    extra: Partial<WarToastEvent> = {},
  ): WarToastEvent {
    return {
      name,
      id: item.snapshot.id,
      from,
      to: item.snapshot.state,
      reason: item.close?.reason,
      timestamp: this.clock.now(),
      snapshot: item.snapshot,
      ...extra,
    };
  }

  private fire(
    name: WarToastEventName,
    item: Item,
    from: WarToastState,
    extra: Partial<WarToastEvent> = {},
  ): void {
    for (const listener of this.listeners.get(name) ?? []) {
      try {
        listener(this.event(name, item, from, extra));
      } catch (error) {
        warnToast('WT-W011', `a ${name} listener failed (${String(error)}).`);
      }
    }
  }

  private changed(): void {
    this.dirty = true;
    if (this.notifying) return;
    this.notifying = true;
    queueMicrotask(() => {
      this.notifying = false;
      for (const listener of this.subscribers) listener();
    });
  }
}

export type WarToasterStore = ToasterStore;

export interface WarToastLeakReport {
  toasters: number;
  toasts: number;
  timers: number;
  details: WarToastDebugState[];
}

/** State of every toaster, for debugging and tests. */
export function getToastDebugState(): WarToastDebugState[] {
  return [...instances.values()].map((store) => store.getDebugState());
}

/**
 * Destroys every toaster and registry entry so the next test starts clean.
 * With `assertClean` it throws when toasts or timers were left behind.
 */
export function resetWarToast(
  options: { assertClean?: boolean } = {},
): WarToastLeakReport {
  const details = getToastDebugState();
  const report: WarToastLeakReport = {
    toasters: details.length,
    toasts: details.reduce((n, d) => n + d.toasts.length, 0),
    timers: details.reduce((n, d) => n + d.timers, 0),
    details: details.filter((d) => d.toasts.length || d.timers),
  };
  for (const store of [...instances.values()]) store.destroy();
  instances.clear();
  customTypes.clear();
  templates.clear();
  warnedTypes.clear();
  if (options.assertClean && (report.toasts || report.timers))
    throw new Error(
      `WarToast leak: ${report.toasts} toast(s) and ${report.timers} timer(s) were left behind.`,
    );
  return report;
}

/** Returns the isolated toaster with this id, creating it on first use. */
export function createToaster(
  options: Partial<WarToasterConfig> & { id?: string } = {},
): WarToasterStore {
  const { id = 'default', ...config } = options;
  let store = instances.get(id);
  if (!store) instances.set(id, (store = new ToasterStore(id, config)));
  else store.configure(config);
  return store;
}

type Shortcut = (
  message: WarToastContent,
  options?: WarToastOptions,
) => WarToastHandle;

export type WarToastApi = Shortcut & {
  [K in Exclude<WarToastType, 'neutral'>]: Shortcut;
} & Pick<
    WarToasterStore,
    | 'update'
    | 'dismiss'
    | 'remove'
    | 'dismissGroup'
    | 'updateGroup'
    | 'dismissAll'
    | 'pause'
    | 'resume'
    | 'getPauseReasons'
    | 'pauseQueue'
    | 'resumeQueue'
    | 'extend'
    | 'getRemaining'
    | 'getState'
    | 'isActive'
    | 'getAll'
    | 'find'
    | 'getQueue'
    | 'getSnapshot'
    | 'subscribe'
    | 'on'
    | 'off'
    | 'once'
    | 'onDismissed'
    | 'onAction'
    | 'announce'
    | 'getHistory'
    | 'getEntry'
    | 'subscribeHistory'
    | 'getUnreadCount'
    | 'markRead'
    | 'markUnread'
    | 'markAllRead'
    | 'clearHistory'
    | 'removeEntry'
    | 'promise'
  >;

/** The imperative API bound to one toaster. */
export function toastFor(toasterId = 'default'): WarToastApi {
  const store = () => createToaster({ id: toasterId });
  const show: Shortcut = (message, options) => store().show(message, options);
  const api = show as unknown as Record<string, unknown>;
  for (const type of [
    'info',
    'success',
    'warning',
    'error',
    'loading',
  ] as const)
    api[type] = (message: WarToastContent, options?: WarToastOptions) =>
      show(message, { ...options, type });
  for (const name of [
    'update',
    'dismiss',
    'remove',
    'dismissGroup',
    'updateGroup',
    'dismissAll',
    'pause',
    'resume',
    'getPauseReasons',
    'pauseQueue',
    'resumeQueue',
    'extend',
    'getRemaining',
    'getState',
    'isActive',
    'getAll',
    'find',
    'getQueue',
    'getSnapshot',
    'subscribe',
    'on',
    'off',
    'once',
    'onDismissed',
    'onAction',
    'announce',
    'getHistory',
    'getEntry',
    'subscribeHistory',
    'getUnreadCount',
    'markRead',
    'markUnread',
    'markAllRead',
    'clearHistory',
    'removeEntry',
    'promise',
  ] as const)
    api[name] = (...args: unknown[]) => {
      const target = store();
      return (target[name] as (...all: unknown[]) => unknown).apply(
        target,
        args,
      );
    };
  return api as unknown as WarToastApi;
}

/** Shows a toast in the default `<war-toaster>` region. */
export const toast: WarToastApi = toastFor();
