import { html, nothing } from 'lit';
import { FORMATS, COPY_SIZES, VARIANTS, ANIMATIONS, CopyFailure } from './copy-button-constants.js';

export type WarCopyFormat = (typeof FORMATS)[number];

export type WarCopySize = (typeof COPY_SIZES)[number];

/** Feedback state: read-only `state`, CSS `:state(success|error)` and `data-state`. */
export type WarCopyState = 'idle' | 'success' | 'error';

export type WarCopyVariant = (typeof VARIANTS)[number];

export type WarCopyAnimation = (typeof ANIMATIONS)[number];

export type WarCopyErrorMessages = Partial<
  Record<WarCopyFailureReason, string>
>;

/** Which source supplied the content. */
export type WarCopySource =
  | 'selection'
  | 'function'
  | 'url'
  | 'values'
  | 'for'
  | 'rows'
  | 'html'
  | 'value'
  | 'image'
  | 'item';

/** Why a copy did not happen. Stable, safe to switch on. */
export type WarCopyFailureReason =
  | 'empty' // nothing to copy
  | 'blocked' // e.g. a password field without `allow-password`
  | 'missing-target' // `for` / `image` did not resolve
  | 'invalid' // bad input such as an unparsable url or a non-PNG blob
  | 'too-large' // longer than `max-length` / `max-bytes`
  | 'source' // `getValue` or reading the source failed
  | 'before-copy' // `beforeCopy` hook threw or rejected
  | 'timeout' // `getValue` or `beforeCopy` took longer than `timeout`
  | 'transform' // `transform` threw
  | 'denied' // the browser refused clipboard access
  | 'unsupported' // no clipboard path available for this format
  | 'disabled' // disabled, soft-disabled or loading (copy() only)
  | 'canceled'; // canceled by `war-copy`, `war-copy-before`, `beforeCopy` or confirmation

export interface WarCopyDetail {
  /** Plain text to be written (masked when `mask` is enabled). Undefined while an async source is pending. */
  text?: string;
  /** Alias of `text` for convenience (masked when `mask` is enabled). */
  value?: string;
  /** Sanitised HTML, only for `format="html"` and sync sources (omitted when masked). */
  html?: string;
  format: WarCopyFormat;
  source: WarCopySource;
  /** Free-form data, e.g. the code language. */
  language: string;
  /** True when `text`/`value` were masked to protect sensitive values in logs/previews. */
  masked?: boolean;
  /** Item identifier when triggered from an `items` list row. */
  itemId?: string;
  /** Zero-based row index when triggered from an `items` list row. */
  itemIndex?: number;
}

export interface WarCopySuccessDetail extends WarCopyDetail {
  text: string;
  value: string;
  /** `clipboard` = async Clipboard API, `legacy` = selection execCommand fallback. */
  method: 'clipboard' | 'legacy';
  /** True when the selection-based fallback wrote to the clipboard. */
  fallback: boolean;
  /** True when a richer format fell back to plain text. */
  degraded: boolean;
  /** Always `'success'` on `war-copy-success`. */
  result: 'success';
  /** Epoch timestamp in milliseconds when the copy finished. */
  timestamp: number;
}

export interface WarCopyErrorDetail {
  reason: WarCopyFailureReason;
  error?: unknown;
  /** True when the manual selection prompt was opened because the clipboard was blocked. */
  manual?: boolean;
  format?: WarCopyFormat;
  result?: 'canceled' | 'error';
  timestamp?: number;
  itemId?: string;
  itemIndex?: number;
}

export interface WarCopyStateDetail {
  state: WarCopyState;
}

export interface WarCopyEmptyDetail {
  /** True while `disable-when-empty` finds nothing to copy. */
  empty: boolean;
}

export interface WarCopyClearDetail {
  /** True when the clipboard was cleared to an empty string. */
  cleared: boolean;
  /** Why clearing did not occur when `cleared` is false. */
  reason?: 'denied' | 'changed' | 'hidden';
  error?: unknown;
}

export interface WarCopyBeforeContext {
  value: string;
  text: string;
  html?: string;
  format: WarCopyFormat;
  source: WarCopySource;
  language: string;
  signal: AbortSignal;
}

export type WarCopyBeforeResult =
  | void
  | boolean
  | string
  | {
      cancel?: boolean;
      value?: string;
      text?: string;
      html?: string;
    };

export type WarCopyBeforeHook = (
  context: WarCopyBeforeContext,
) => WarCopyBeforeResult | Promise<WarCopyBeforeResult>;

export interface WarCopyBeforeEventDetail {
  /** Mutable value that listeners may override before copy proceeds. */
  value: string;
  /** Alias of `value`. */
  text: string;
  html?: string;
  format: WarCopyFormat;
  source: WarCopySource;
  language: string;
}

export interface WarCopyConfirmContext {
  format: WarCopyFormat;
  source: WarCopySource;
  sensitive: boolean;
  itemId?: string;
}

export type WarCopyConfirmOption =
  | boolean
  | string
  | ((context: WarCopyConfirmContext) => boolean | Promise<boolean>);

export interface WarCopyResetOptions {
  /** Also reset the copy counter to 0. */
  count?: boolean;
  /** Remove persisted settings from storage and restore defaults. */
  clearPersisted?: boolean;
  /** Cancel any active auto-clear clipboard timer (default true). */
  cancelClear?: boolean;
}

export type WarCopyInteractionAction =
  | 'copy'
  | 'shortcut'
  | 'confirm-open'
  | 'confirm-accept'
  | 'confirm-cancel'
  | 'clear'
  | 'reset'
  | 'disabled-attempt';

export interface WarCopyInteractionDetail {
  action: WarCopyInteractionAction;
  result?: 'success' | 'error' | 'canceled' | 'blocked';
  format: WarCopyFormat;
  method?: 'clipboard' | 'legacy';
  source?: WarCopySource;
  reason?: WarCopyFailureReason | 'changed' | 'hidden';
  trigger: 'click' | 'shortcut' | 'api';
  sensitive: boolean;
  /** Character length of copied text; omitted when sensitive or masked. */
  length?: number;
  itemId?: string;
  sequence: number;
  timestamp: number;
}

export interface WarCopyEventMap {
  'war-copy': CustomEvent<WarCopyDetail>;
  'war-copy-before': CustomEvent<WarCopyBeforeEventDetail>;
  'war-copy-success': CustomEvent<WarCopySuccessDetail>;
  'war-copy-error': CustomEvent<WarCopyErrorDetail>;
  'war-copy-state-change': CustomEvent<WarCopyStateDetail>;
  'war-copy-empty-change': CustomEvent<WarCopyEmptyDetail>;
  'war-copy-clear': CustomEvent<WarCopyClearDetail>;
  'war-copy-interaction': CustomEvent<WarCopyInteractionDetail>;
}

export type WarCopyResult =
  ({ ok: true } & WarCopySuccessDetail) | ({ ok: false } & WarCopyErrorDetail);

/** The subset of `navigator.clipboard` the component uses. Inject your own in tests. */
export interface WarClipboard {
  writeText(text: string): Promise<void>;
  write?(items: ClipboardItem[]): Promise<void>;
  readText?(): Promise<string>;
}

export interface WarCopyContext {
  /** Aborted when `timeout` elapses or the button is removed. */
  signal: AbortSignal;
}

export type Target = string | Element | null | undefined;

export type Later<T> = T | Promise<T>;

export interface Plan {
  source: WarCopySource;
  text: Later<string>;
  html?: Later<string>;
  image?: Later<Blob>;
  /** Rejects with a CopyFailure when an async source or the transform fails. */
  settled: Promise<unknown>;
}

export interface Finished {
  text: string;
  html?: string;
}
