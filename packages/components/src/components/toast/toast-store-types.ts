import type { WarToastAction, WarToastEvent, WarToastOptions, WarToastPatch, WarToastSnapshot } from './toast-store-options.js';
import type { WarToastFormatters } from './toast-i18n.js';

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

