import { type WarToastHistoryEntry } from './toast-history.js';
import { type WarToastSanitizer } from './toast-security.js';
import type { WarToastActionDismiss, WarToastActionsRenderer, WarToastCloseButton, WarToastContent, WarToastContentMode, WarToastDedupeStrategy, WarToastDismissReason, WarToastEventName, WarToastRenderer, WarToastState, WarToastTitleTag, WarToastTypeName, WarToastVariant } from './toast-store-types.js';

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
