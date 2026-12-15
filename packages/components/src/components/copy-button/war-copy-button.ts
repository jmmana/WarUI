import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
  unsafeCSS,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  COPY_DENSITIES,
  COPY_PARTS,
  COPY_STATES,
  COPY_THEMES,
  applyNonceSheet,
  buildCopyThemeCss,
  copyButtonTokens,
  createCopyButtonTheme,
  fontScale as buildFontScaleTokens,
  inheritedCopyDensity,
  paletteThemeTokens,
  parseBrandInput,
  resolveCopyTheme,
  tokensToCss,
  type ColorPalette,
  type ResolvedCopyTheme,
  type WarCopyDensity,
} from './copy-theming.js';
import {
  Messages,
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import {
  COPY_BIDI_MODES,
  COPY_UNIT_SYSTEMS,
  COPY_WRITING_MODES,
  abbreviateCopyLabel,
  createCopyCollator,
  detectCopyDirection,
  directionStep,
  formatCopyCount,
  formatCopyDate,
  formatCopyNumber,
  formatCopyQuantity,
  parseNormalizedNumber,
  resolveCopyLocale,
  safeLineHeight,
  sortCopyItemsByLocale,
  toCopyPseudoLocale,
  truncateBidiMiddle,
  type WarCopyLocaleChangeDetail,
} from './copy-i18n.js';
import {
  TOAST_POSITIONS,
  previewText,
  type WarCopyToastPosition,
} from './copy-feedback.js';
import {
  TOOLTIP_PLACEMENTS,
  flipPlacement,
  oppositePlacement,
  type WarCopyTooltipPlacement,
} from './copy-layout.js';
import {
  FALLBACK_MODES,
  clearPersistedSettings,
  detectSecureContext,
  formatAriaShortcut,
  isInIframe,
  isNativeCopyConflict,
  isTypingTarget,
  loadPersistedSettings,
  maskValue,
  matchesShortcut,
  normalizeCopyItems,
  parseShortcut,
  queryClipboardPermission,
  savePersistedSettings,
  type NormalizedCopyItem,
  type ParsedShortcut,
  type WarCopyFallback,
  type WarCopyItem,
  type WarCopyMask,
  type WarCopyPermissionState,
  type WarCopySupportStatus,
} from './copy-security.js';
import {
  ANNOUNCE_LEVELS,
  COPY_BUTTON_KEYMAP,
  ITEM_ROLES,
  MOTIONS,
  TEXT_ALTERNATIVES,
  buildKeyboardAlternatives,
  computeChangeSummary,
  computeTextAlternative,
  resolveIdListText,
  resolveItemPosition,
  resolveKeyAction,
  type WarCopyA11ySnapshot,
  type WarCopyItemState,
  type WarCopyKeyboardAlternative,
  type WarCopyKeymapEntry,
} from './copy-a11y.js';
import {
  COPY_BUTTON_REFERENCE_STATES,
  COPY_SAMPLING_METHODS,
  CopyEventLog,
  CopyLazyFeatureManager,
  CopyPerfTracker,
  CopyResourceRegistry,
  DEFAULT_RENDER_BUDGET_MS,
  SYSTEM_CLOCK,
  createInitialErrorBoundaryState,
  defaultLazyFeatureLoader,
  formatDeterministicCount,
  getSharedCopyObserverStats,
  sharedCopyObservers,
  summarizeLargeData,
  summarizeLargeText,
  validateCopyInput,
  type WarCopyClock,
  type WarCopyDataState,
  type WarCopyDataSummary,
  type WarCopyDiagnosticsReport,
  type WarCopyErrorBoundaryState,
  type WarCopyEventLogEntry,
  type WarCopyFeatureState,
  type WarCopyLazyFeatureResult,
  type WarCopyPerfMetrics,
  type WarCopyReferenceState,
  type WarCopyStateSnapshot,
  type WarCopyUpdatePatch,
} from './copy-reliability.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_TONES,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { en as copyButtonEnglish } from '@warlockcode/warui-core/i18n/messages/copy-button';
import { registerMessages } from '../../base/messages.js';

registerMessages('copy-button', 'en', copyButtonEnglish);

import type * as Adorn from './features/adorn.js';
import type * as Toast from './features/toast.js';
import { defineFeatures } from '../../base/features.js';

const copyButtonMessages = new Messages();

const FORMATS = ['text', 'html', 'tsv', 'csv', 'image'] as const;
const COPY_SIZES = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const satisfies readonly WarSize[];
const DEFAULT_MAX_LENGTH = 1_000_000;
const DEFAULT_MAX_BYTES = 20 * 1024 * 1024;
const DEFAULT_SUCCESS_DURATION = 2000;
const VARIANTS = ['filled', 'outlined', 'ghost'] as const;
const DEFAULT_TOOLTIP_DELAY = 500;
const ANIMATIONS = ['none', 'pulse', 'draw'] as const;
/** Properties that define what is copied: changing one re-arms the feedback. */
const SOURCE_PROPERTIES = [
  'value',
  'for',
  'from',
  'html',
  'image',
  'url',
  'currentUrl',
  'values',
  'rows',
  'format',
] as const;

export type WarCopyFormat = (typeof FORMATS)[number];
export type WarCopySize = (typeof COPY_SIZES)[number];
/** Feedback state: read-only `state`, CSS `:state(success|error)` and `data-state`. */
export type WarCopyState = 'idle' | 'success' | 'error';
export type WarCopyVariant = (typeof VARIANTS)[number];
export type { WarCopyTooltipPlacement };
export type WarCopyAnimation = (typeof ANIMATIONS)[number];
export type { WarCopyToastPosition };
export type {
  WarCopyFallback,
  WarCopyItem,
  WarCopyMask,
  WarCopyPermissionState,
  WarCopySupportStatus,
};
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

type Target = string | Element | null | undefined;
type Later<T> = T | Promise<T>;

interface Plan {
  source: WarCopySource;
  text: Later<string>;
  html?: Later<string>;
  image?: Later<Blob>;
  /** Rejects with a CopyFailure when an async source or the transform fails. */
  settled: Promise<unknown>;
}

interface Finished {
  text: string;
  html?: string;
}

class CopyFailure extends Error {
  constructor(
    readonly reason: WarCopyFailureReason,
    readonly cause?: unknown,
  ) {
    super(reason);
  }
}

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function';

// ---- HTML allow-list sanitiser ------------------------------------------

const ALLOWED_TAGS = new Set(
  (
    'p br b i u em strong s code pre blockquote ul ol li dl dt dd h1 h2 h3 h4 h5 h6 ' +
    'table thead tbody tfoot tr th td caption colgroup col a img span div sub sup hr'
  ).split(' '),
);
const PLAIN_ATTRIBUTES = new Set(['title', 'lang']);
const LINK_SCHEMES = new Set(['http', 'https', 'mailto', 'tel']);

function schemeOf(value: string): string | undefined {
  const compact = value.replace(/[\u0000- ]/g, '');
  return /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1]?.toLowerCase();
}

function safeAttribute(tag: string, name: string, value: string): boolean {
  if (PLAIN_ATTRIBUTES.has(name)) return true;
  if (name === 'dir') return ['ltr', 'rtl', 'auto'].includes(value);
  if (name === 'colspan' || name === 'rowspan') return /^\d{1,4}$/.test(value);
  if (tag === 'a' && name === 'href') {
    const scheme = schemeOf(value);
    return scheme === undefined || LINK_SCHEMES.has(scheme);
  }
  if (tag === 'img' && name === 'alt') return true;
  return false;
}

/**
 * Allow-list sanitiser for clipboard HTML. The input is parsed into an inert
 * document (never attached to the page, so nothing runs or loads) and copied
 * node by node into a fresh tree: only allowed elements and attributes survive,
 * every other element is dropped together with its content, comments are
 * removed and `style`/event attributes never copy over. Images keep `src` only
 * for http(s) (same-origin unless `remoteImages`) and raster `data:` URLs.
 */
function sanitizeHtml(
  win: Window & typeof globalThis,
  source: string,
  options: { remoteImages: boolean; base: string },
): Finished {
  const doc = new win.DOMParser().parseFromString(source, 'text/html');
  const out = doc.createElement('body');
  const image = (node: Element, target: Node): void => {
    const alt = node.getAttribute('alt') ?? '';
    const src = (node.getAttribute('src') ?? '').trim();
    let keep = false;
    if (/^data:image\/(png|gif|jpe?g|webp)[;,]/i.test(src.replace(/\s/g, ''))) {
      keep = true;
    } else if (src && ['http', 'https', undefined].includes(schemeOf(src))) {
      try {
        const url = new URL(src, options.base);
        keep =
          options.remoteImages || url.origin === new URL(options.base).origin;
      } catch {
        keep = false;
      }
    }
    if (!keep) {
      if (alt) target.appendChild(doc.createTextNode(alt));
      return;
    }
    const copy = doc.createElement('img');
    copy.setAttribute('src', src);
    if (alt) copy.setAttribute('alt', alt);
    target.appendChild(copy);
  };
  const walk = (from: Node, to: Node): void => {
    for (const node of [...from.childNodes]) {
      if (node.nodeType === 3) {
        to.appendChild(doc.createTextNode(node.textContent ?? ''));
      } else if (node.nodeType === 1) {
        const element = node as Element;
        const tag = element.localName.toLowerCase();
        if (!ALLOWED_TAGS.has(tag)) continue; // dropped with its content
        if (tag === 'img') {
          image(element, to);
          continue;
        }
        const copy = doc.createElement(tag);
        for (const attribute of [...element.attributes]) {
          const name = attribute.name.toLowerCase();
          if (safeAttribute(tag, name, attribute.value))
            copy.setAttribute(name, attribute.value);
        }
        walk(element, copy);
        to.appendChild(copy);
      } // comments, processing instructions: dropped
    }
  };
  walk(doc.body, out);
  return { html: out.innerHTML, text: out.textContent ?? '' };
}

// ---- table / csv helpers -------------------------------------------------

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'function' || typeof value === 'symbol') return '';
  return (value as number | boolean | bigint | string).toString();
}

/** Spreadsheet formula guard: neutralise cells that would run as formulas. */
function guardFormula(text: string): string {
  return /^\s*[=+\-@＝＋－＠]/.test(text) || /^[\t\r]/.test(text)
    ? `'${text}`
    : text;
}

function cell(
  value: unknown,
  delimiter: string,
  tsv: boolean,
  guard: boolean,
): string {
  let text = toText(value);
  if (guard) text = guardFormula(text);
  if (tsv) return text.replace(/[\t\r\n]/g, ' ');
  return text.includes(delimiter) || /["\r\n]/.test(text)
    ? `"${text.replaceAll('"', '""')}"`
    : text;
}

function serializeRows(
  rows: readonly unknown[][],
  delimiter: string,
  tsv: boolean,
  guard: boolean,
): string {
  return rows
    .map((row) => (Array.isArray(row) ? row : [row]))
    .map((row) =>
      row.map((value) => cell(value, delimiter, tsv, guard)).join(delimiter),
    )
    .join('\n');
}

function tableRows(element: Element): string[][] {
  return element.matches('table')
    ? [...element.querySelectorAll('tr')].map((row) =>
        [...row.querySelectorAll('th,td')].map(
          (c) => c.textContent?.trim() ?? '',
        ),
      )
    : [
        ...element.querySelectorAll(':scope > li, :scope > dt, :scope > dd'),
      ].map((item) => [item.textContent?.trim() ?? '']);
}

function isPasswordField(element: Element): boolean {
  const type = (element as { type?: unknown }).type;
  return (
    (typeof type === 'string' && type.toLowerCase() === 'password') ||
    (element.getAttribute('type') ?? '').toLowerCase() === 'password' ||
    (element.getAttribute('autocomplete') ?? '')
      .toLowerCase()
      .includes('password')
  );
}

const passwordFields = (root: Element): Element[] =>
  [...root.querySelectorAll('input,[autocomplete]')].filter(isPasswordField);

/** Ghost variant: transparent fill and border, text in the tone colour. */
function ghostRules(): string {
  const rule = (selector: string, tone: string): string =>
    `${selector} { --war-copy-button-fill: transparent; --war-copy-button-text: var(--war-color-${tone}); --war-copy-button-stroke: transparent; }`;
  return [
    rule(":host([variant='ghost'])", 'primary'),
    ...WAR_TONES.map((tone) =>
      rule(`:host([variant='ghost'][tone='${tone}'])`, tone),
    ),
  ].join('\n');
}

/**
 * Button that copies text, element content, input values, HTML, tables,
 * links or images to the clipboard.
 *
 * Source priority: `copy-selection`, `getValue`, `current-url`/`url`,
 * `values`, `for`, `rows` (tsv/csv), `html`, `value`.
 *
 * User gesture: for synchronous sources the clipboard is called in the same
 * task as the click. Asynchronous sources (`getValue`, images, an async
 * `transform`) hand promises to `ClipboardItem` so the gesture is preserved;
 * browsers without `clipboard.write` wait for the promise and may then refuse.
 *
 * Clipboard access: `navigator.clipboard`, or the injected `clipboard`. When
 * the async API is missing or refuses, plain text falls back to
 * `document.execCommand('copy')` through an off-screen textarea unless
 * `no-fallback` is set. HTML degrades to its plain text; images degrade to
 * `value` as text, otherwise report `unsupported`.
 *
 * Events: `war-copy` is cancelable and fires before writing; when it is
 * canceled `war-copy-error` also fires with reason `canceled`. `copy()` on a
 * disabled/loading button resolves `{ ok: false, reason: 'disabled' }` and
 * fires nothing.
 *
 * Security notes: `remove-params` should list secrets (token, session, ...)
 * that must not leave the page. URLs never keep credentials or the hash
 * unless `keep-hash`. HTML is sanitised with an allow-list; `no-sanitize`
 * disables that for trusted content. csv/tsv cells that look like formulas are
 * prefixed with `'` unless `no-formula-guard`.
 *
 * @tag war-copy-button
 * @attr {string} value - Fixed text to copy.
 * @attr {string} for - CSS selector (resolved in the host's root) of the element to read, like `<label for>`. The `for` property also accepts an Element.
 * @attr {string} from - What to read from the element: `auto` (value of fields, otherwise text), `text`, `value`, `html`, `attribute:<name>` or `property:<name>`.
 * @attr {boolean} allow-password - Allow copying password fields (blocked by default).
 * @attr {WarCopyFormat} format - `text | html | tsv | csv | image`.
 * @attr {boolean} no-sanitize - Skip the HTML sanitiser (trusted content only).
 * @attr {boolean} remote-images - Keep cross-origin `<img>` in copied HTML (default: replaced by alt text).
 * @attr {string} delimiter - Cell delimiter for tsv/csv (default tab/comma).
 * @attr {boolean} no-formula-guard - Do not prefix formula-like csv/tsv cells.
 * @attr {string} strip - Literal prefix removed from every line (e.g. `$ `).
 * @attr {boolean} trim - Trim trailing whitespace per line and surrounding blank lines.
 * @attr {string} language - Data only (e.g. code language), echoed in event details.
 * @attr {string} separator - Joiner for `values` (default newline).
 * @attr {boolean} unique - Remove duplicates from `values`.
 * @attr {string} url - Link to copy; relative URLs resolve against the document.
 * @attr {boolean} current-url - Copy the current page URL.
 * @attr {string} remove-params - Comma separated query parameters to drop from the link (list your secrets here).
 * @attr {boolean} keep-hash - Keep the `#fragment` (dropped by default).
 * @attr {boolean} copy-selection - Copy the text selection inside `for` (or the document).
 * @attr {number} max-length - Largest text, in characters.
 * @attr {number} max-bytes - Largest image, in bytes (default 20 MB).
 * @attr {number} timeout - Milliseconds before a pending `getValue` is aborted (0 = none).
 * @attr {boolean} allow-empty - Copy empty content instead of reporting `empty`.
 * @attr {boolean} no-fallback - Never use the legacy execCommand path.
 * @attr {string} label - Accessible name for icon-only buttons and the default text (visible text is never overridden).
 * @attr {boolean} icon-only - Slotted content is an icon; the accessible name comes from `label`.
 * @attr {number} success-duration - Milliseconds the success state (check icon, message) stays; 0 keeps it until `reset()`. Default 2000.
 * @attr {string} success-message - Text of the tooltip after a copy (default: localized "Copied"). Also the default announcement.
 * @attr {string} success-announcement - Text for the live region after a successful copy (default: `success-message`).
 * @attr {boolean} no-manual-fallback - Do not open the select-and-press-Ctrl+C prompt when the clipboard is denied or unavailable.
 * @attr {string} toast - Also show a stacked toast at `top|bottom` plus optional `-start|-end`.
 * @attr {boolean} show-count - Show how many times this button copied successfully (this page view only).
 * @attr {WarCopyAnimation} animation - `none | pulse | draw`; instant under `prefers-reduced-motion`.
 * @attr {number} preview-length - Show up to this many characters of the copied text (0 = off).
 * @attr {boolean} sensitive - Value is a secret: the preview is masked and the manual copy prompt never shows it. Implied for password sources.
 * @attr {boolean} preview-mask - Mask the preview only (the manual prompt is unaffected; use `sensitive` for secrets).
 * @attr {boolean} disable-when-empty - Block activation while the source is empty.
 * @attr {string} disabled-reason - Text explaining why the button is blocked (default for empty: localized "Nothing to copy").
 * @attr {boolean} show-reason - Show the reason visibly (it always describes the button for assistive technology).
 * @attr {boolean} loading - Pending state blocks activation (also set internally while copying, as aria-busy).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {WarTone} tone - Semantic colour role.
 * @attr {WarAppearance} appearance - Fill treatment.
 * @attr {WarCopySize} size - `xs | sm | md | lg | xl` (default `md`).
 * @attr {WarCopyVariant} variant - `filled | outlined | ghost`; takes precedence over `appearance` (use `appearance="soft"` for the soft fill).
 * @attr {WarShape} shape - `circle | rounded | square | pill` (default `rounded`); `circle` is round only with `icon-only`.
 * @attr {boolean} inline - Sits in running text: inherits the font size and aligns to the text baseline; no minimum touch target.
 * @attr {boolean} adornment - Sits inside the end of a field (absolutely positioned in the nearest positioned ancestor). With `for` pointing at an input, that input's end padding grows to keep text clear of the button.
 * @attr {boolean} overlay - Floats in the top end corner of its (positioned) parent, shown while the parent is hovered or has focus; always visible on touch devices.
 * @attr {boolean} reveal-on-hover - Visible only while the parent is hovered or has focus (stays keyboard reachable; always visible on touch, hidden in print).
 * @attr {WarCopyTooltipPlacement} tooltip-placement - `top | bottom | start | end` (default `bottom`); flips to the opposite side when it would leave the viewport.
 * @attr {number} tooltip-delay - Milliseconds before the icon-only name tooltip shows on hover (default 500; focus shows it at once).
 * @attr {string} hint - Small secondary text (such as a shortcut) after the label; described to assistive technology, not part of the name.
 * @attr {boolean} no-icon - Hide the default copy icon (the `start` slot still works).
 * @attr {WarCopyFallback} fallback - Selection fallback strategy: `auto | selection | none` (default `auto`).
 * @attr {boolean|string} mask - Hide the value in previews and event logs while copying the real text. Pass `true` (or bare `mask`) for default bullets, a custom string, or a function property.
 * @attr {number} clear-after - Milliseconds after a copy to clear the clipboard (0 = off). Shows a live countdown and skips clearing if the clipboard changed.
 * @attr {boolean|string} confirm - Require confirmation before copying sensitive data. Pass `true`, a custom prompt string, or an async/sync predicate function property.
 * @attr {string} shortcut - Global keyboard shortcut that triggers copy (e.g. `Mod+Shift+C`), ignoring typing fields, IME composition, and native copy when text is selected.
 * @attr {string} persist-key - Storage key used to remember format/settings across reloads.
 * @attr {WarCopyTheme} theme - `auto | light | dark | high-contrast`. Sets `data-war-theme` on the host so tokens switch in pure CSS without flicker; `auto` follows the nearest `data-theme`/`data-war-theme` region and system preference.
 * @attr {WarCopyDensity} density - `compact | comfortable | spacious`. Changes spacing independently of `size`; inherited from `data-war-density` or `WarUIConfig` when unset.
 * @attr {boolean} selected - Selected state; reflected as `:state(selected)` and `data-state`.
 * @attr {string} brand - Brand colour (`#rgb`/`#rrggbb`) or JSON `BrandInput` applied without inline style attributes.
 * @attr {string} palette - Named colour palette (`blues | orange-blue | okabe-ito | brand`) for preview and status tokens.
 * @attr {number} font-scale - Scale factor (0.5 to 3) applied to typography size tokens.
 * @attr {string} nonce - CSP nonce used when a fallback `<style>` element is required.
 * @attr {string} locale - BCP 47 locale for texts, numbers, dates and default direction; falls back to `lang` or the page locale.
 * @attr {string} numbering-system - Numbering system for displayed digits (e.g. `arab`, `deva`).
 * @attr {string} date - ISO date string or timestamp formatted in the active locale.
 * @attr {string} calendar - Calendar system for `date` (e.g. `gregory`, `islamic`, `japanese`).
 * @attr {string} time-zone - IANA time zone for `date` (e.g. `UTC`, `Asia/Riyadh`).
 * @attr {string} currency - ISO 4217 currency code for numeric formatting (e.g. `EUR`, `USD`).
 * @attr {string} unit - Measurement unit for numeric formatting (e.g. `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Unit system (`metric | imperial`) for automatic unit conversion hints.
 * @attr {number} numeric-value - Numeric value parsed with digit normalization while keeping underlying data plain.
 * @attr {'isolate' | 'plaintext' | 'none'} bidi - Bidirectional isolation mode for labels and previews (default `isolate`).
 * @attr {number} abbreviate - Maximum grapheme length for the displayed label; keeps the full label in tooltips and accessible text.
 * @attr {number} truncate-middle - Maximum grapheme length for safe middle-truncation of displayed labels.
 * @attr {boolean} pseudo-locale - Renders accented, lengthened pseudo-localised text for layout testing.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode (`horizontal-tb | vertical-rl | vertical-lr`).
 * @attr {string} line-height - Line height override for tall or complex scripts.
 * @attr {boolean} sort-values - Sort `values` using `Intl.Collator` for the active locale before joining.
 * @slot - Label (default: localized "Copy").
 * @slot start - Leading content such as an icon.
 * @slot end - Trailing content.
 * @slot success - Icon shown during the success state (default: a check mark).
 * @slot error - Icon shown during the error state (default: a cross).
 * @slot header - Optional custom header content rendered above the button.
 * @slot tooltip - Custom tooltip markup replacing the default tooltip text while keeping behaviour.
 * @slot empty - Custom empty-state content shown instead of the default reason while empty.
 * @fires {CustomEvent<WarCopyBeforeEventDetail>} war-copy-before - Cancelable, fires before `beforeCopy` and `war-copy` so hosts can cancel or override the value.
 * @fires {CustomEvent<WarCopyDetail>} war-copy - Cancelable, before anything is written.
 * @fires {CustomEvent<WarCopySuccessDetail>} war-copy-success - After a successful write.
 * @fires {CustomEvent<WarCopyErrorDetail>} war-copy-error - When copying failed or was canceled.
 * @fires {CustomEvent<WarCopyStateDetail>} war-copy-state-change - When the read-only `state` changes (also `:state(success|error)` and `data-state`).
 * @fires {CustomEvent<WarCopyEmptyDetail>} war-copy-empty-change - When `disable-when-empty` starts or stops finding nothing to copy.
 * @fires {CustomEvent<WarCopyClearDetail>} war-copy-clear - When an auto-clear clipboard timer finishes, is skipped, or is denied.
 * @fires {CustomEvent<WarCopyInteractionDetail>} war-copy-interaction - Analytics-free, privacy-safe plain interaction hook for host measurement.
 * @fires {CustomEvent<WarCopyLocaleChangeDetail>} war-copy-button-locale-change - When the effective locale or direction changes at runtime.
 * @csspart base - Native button.
 * @csspart header - Header wrapper for the `header` slot.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @csspart icon - Success check icon.
 * @csspart spinner - Loading indicator.
 * @csspart count - Copy counter.
 * @csspart tooltip - Message next to the button.
 * @csspart copy-icon - Default copy icon (replaced by the `start` slot).
 * @csspart error-icon - Error icon.
 * @csspart hint - Secondary text.
 * @csspart preview - Preview of the copied text.
 * @csspart reason - Why the button is blocked.
 * @csspart empty - Empty state wrapper for the `empty` slot.
 * @csspart status - Live region announcing copy results.
 * @csspart manual - Manual selection prompt (textarea).
 * @csspart countdown - Active auto-clear clipboard countdown indicator.
 * @csspart confirm - Confirmation dialog popover.
 * @csspart confirm-message - Confirmation dialog prompt text.
 * @csspart confirm-actions - Confirmation dialog button bar.
 * @csspart confirm-accept - Confirmation accept button.
 * @csspart confirm-cancel - Confirmation cancel button.
 * @csspart list - Data-driven copy item list (`items`).
 * @csspart item - Single row in `items` list.
 * @csspart item-label - Row label in `items` list.
 * @csspart item-value - Row value preview in `items` list.
 * @csspart item-button - Row copy button in `items` list.
 * @csspart list-empty - Empty state shown when `items` is empty.
 * @cssprop --war-copy-button-background - Custom background.
 * @cssprop --war-copy-button-foreground - Custom foreground.
 * @cssprop --war-copy-button-border - Custom border color.
 * @cssprop --war-copy-button-border-width - Border thickness.
 * @cssprop --war-copy-button-radius - Corner radius (overrides the shape).
 * @cssprop --war-copy-button-padding-inline - Inline padding (adjusted by density).
 * @cssprop --war-copy-button-padding-block - Block padding (adjusted by density).
 * @cssprop --war-copy-button-gap - Gap between button parts (adjusted by density).
 * @cssprop --war-copy-button-min-block-size - Minimum block size.
 * @cssprop --war-copy-button-font-family - Font family.
 * @cssprop --war-copy-button-font-size - Font size.
 * @cssprop --war-copy-button-font-weight - Font weight.
 * @cssprop --war-copy-button-numeric - Numeric style (`font-variant-numeric`, default `tabular-nums`).
 * @cssprop --war-copy-button-shadow - Button elevation shadow.
 * @cssprop --war-copy-button-tooltip-background - Tooltip background.
 * @cssprop --war-copy-button-tooltip-foreground - Tooltip foreground.
 * @cssprop --war-copy-button-tooltip-radius - Tooltip corner radius.
 * @cssprop --war-copy-button-tooltip-shadow - Tooltip elevation shadow.
 * @cssprop --war-copy-button-preview-font-family - Preview font family.
 * @cssprop --war-copy-button-preview-color - Preview text colour.
 * @cssprop --war-copy-button-status-accent - Status accent colour.
 * @cssprop --war-copy-button-overlay-offset - Distance of `overlay` from the corner of the parent.
 * @cssprop --war-copy-button-adornment-offset - Distance of `adornment` from the end of the field.
 * @cssprop --war-copy-button-hint-max-size - Widest the hint grows before it is cut with an ellipsis (default 8ch).
 * @cssprop --war-copy-toast-background - Toast background (toasts live in the page, not in the shadow root).
 * @cssprop --war-copy-toast-foreground - Toast text color.
 * @cssprop --war-copy-toast-radius - Toast corner radius.
 * @cssprop --war-copy-button-animation-duration - Length of the pulse/draw animation.
 */
export class WarCopyButton extends WarElement {
  /** Loaded when one of their properties is set; `copy-button/full` loads all. */
  static override features = defineFeatures({
    toast: {
      props: { toast: undefined },
      load: () => import('./features/toast.js'),
    },
    adorn: {
      props: {
        overlay: false,
        revealOnHover: false,
        adornment: false,
        for: undefined,
      },
      load: () => import('./features/adorn.js'),
    },
  });

  /** Enable development-time accessibility warnings (e.g. missing label). */
  static development = false;

  /** Keys the copy button responds to, exposed for help screens. */
  static get keymap(): readonly WarCopyKeymapEntry[] {
    return COPY_BUTTON_KEYMAP;
  }
  static readonly tokens = copyButtonTokens;
  static readonly parts = COPY_PARTS;
  static readonly states = COPY_STATES;

  static override properties = {
    value: { reflect: true },
    for: {},
    from: { reflect: true },
    allowPassword: {
      type: Boolean,
      attribute: 'allow-password',
      reflect: true,
    },
    format: { reflect: true },
    html: {},
    noSanitize: { type: Boolean, attribute: 'no-sanitize', reflect: true },
    remoteImages: { type: Boolean, attribute: 'remote-images', reflect: true },
    image: {},
    delimiter: { reflect: true },
    noFormulaGuard: {
      type: Boolean,
      attribute: 'no-formula-guard',
      reflect: true,
    },
    strip: { reflect: true },
    trim: { type: Boolean, reflect: true },
    language: { reflect: true },
    separator: { reflect: true },
    unique: { type: Boolean, reflect: true },
    url: { reflect: true },
    currentUrl: { type: Boolean, attribute: 'current-url', reflect: true },
    removeParams: { attribute: 'remove-params', reflect: true },
    keepHash: { type: Boolean, attribute: 'keep-hash', reflect: true },
    copySelection: {
      type: Boolean,
      attribute: 'copy-selection',
      reflect: true,
    },
    maxLength: { type: Number, attribute: 'max-length' },
    maxBytes: { type: Number, attribute: 'max-bytes' },
    timeout: { type: Number },
    allowEmpty: { type: Boolean, attribute: 'allow-empty', reflect: true },
    noFallback: { type: Boolean, attribute: 'no-fallback', reflect: true },
    fallback: { reflect: true },
    mask: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          return value;
        },
      },
    },
    clearAfter: { type: Number, attribute: 'clear-after' },
    confirm: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          return value;
        },
      },
    },
    shortcut: { reflect: true },
    persistKey: { attribute: 'persist-key', reflect: true },
    items: { attribute: false },
    label: { reflect: true },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    shape: { reflect: true },
    inline: { type: Boolean, reflect: true },
    adornment: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
    revealOnHover: {
      type: Boolean,
      attribute: 'reveal-on-hover',
      reflect: true,
    },
    tooltipPlacement: { attribute: 'tooltip-placement', reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    hint: { reflect: true },
    noIcon: { type: Boolean, attribute: 'no-icon', reflect: true },
    nameTip: { state: true },
    parentActive: { state: true },
    flipped: { state: true },
    successDuration: { type: Number, attribute: 'success-duration' },
    successMessage: { attribute: 'success-message', reflect: true },
    successAnnouncement: { attribute: 'success-announcement', reflect: true },
    noManualFallback: {
      type: Boolean,
      attribute: 'no-manual-fallback',
      reflect: true,
    },
    toast: { reflect: true },
    showCount: { type: Boolean, attribute: 'show-count', reflect: true },
    animation: { reflect: true },
    previewLength: { type: Number, attribute: 'preview-length' },
    sensitive: { type: Boolean, reflect: true },
    previewMask: { type: Boolean, attribute: 'preview-mask', reflect: true },
    disableWhenEmpty: {
      type: Boolean,
      attribute: 'disable-when-empty',
      reflect: true,
    },
    disabledReason: { attribute: 'disabled-reason' },
    showReason: { type: Boolean, attribute: 'show-reason', reflect: true },
    error: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    windowStart: { type: Number, attribute: 'window-start' },
    animateUpdates: { type: Boolean, attribute: 'animate-updates' },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: { type: Boolean, attribute: 'shared-observers' },
    lazy: { type: Boolean, reflect: true },
    emptyMessage: { attribute: 'empty-content' },
    invalid: { type: Boolean, reflect: true },
    invalidContent: { attribute: 'invalid-content' },
    partial: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    diagnosticsEnabled: {
      type: Boolean,
      attribute: 'diagnostics-enabled',
      reflect: true,
    },
    working: { state: true },
    announcement: { state: true },
    count: { state: true },
    tip: { state: true },
    previewShown: { state: true },
    manualText: { state: true },
    isEmpty: { state: true },
    drawn: { state: true },
    clearRemaining: { state: true },
    confirmOpen: { state: true },
    confirmPromptText: { state: true },
    itemStates: { state: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    tooltip: { reflect: true },
    showOnFocus: {
      type: Boolean,
      attribute: 'show-on-focus',
      converter: {
        fromAttribute: (v: string | null) => v !== null && v !== 'false',
      },
    },
    motion: { reflect: true },
    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    itemRole: { attribute: 'item-role', reflect: true },
    forcedPreview: {
      type: Boolean,
      attribute: 'forced-preview',
      reflect: true,
    },
    tooltipOpen: { state: true },
    theme: { type: String },
    density: { type: String },
    selected: { type: Boolean, reflect: true },
    brand: { type: String },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: { type: String },
    tokens: { attribute: false },
    customPalette: { attribute: false },
    locale: { reflect: true },
    numberFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    date: { reflect: true },
    dateFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    numericValue: {
      attribute: 'numeric-value',
      reflect: true,
      converter: {
        fromAttribute: (text: string | null): number | undefined =>
          text === null ? undefined : parseNormalizedNumber(text),
        toAttribute: (val: unknown): string | null =>
          typeof val === 'number' && Number.isFinite(val) ? String(val) : null,
      },
    },
    bidi: { reflect: true },
    abbreviate: { type: Number, reflect: true },
    truncateMiddle: {
      type: Number,
      attribute: 'truncate-middle',
      reflect: true,
    },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    sortValues: { type: Boolean, attribute: 'sort-values', reflect: true },
    collator: { attribute: false },
    messages: { attribute: false },
    partsVisible: { state: true },
    compactLayout: { state: true },
    lazyPlaceholder: { state: true },
    summaryNotice: { state: true },
    diagnosticsOpen: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      ${unsafeCSS(buildCopyThemeCss())}
      :host {
        display: inline-block;
        --war-copy-button-fill: var(
          --war-color-primary,
          var(--_war-cb-primary)
        );
        --war-copy-button-text: var(
          --war-color-on-primary,
          var(--_war-cb-on-primary)
        );
        --war-copy-button-stroke: var(
          --war-color-primary,
          var(--_war-cb-primary)
        );
        font-family: var(--war-copy-button-font-family, var(--war-font-family));
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-copy-button-gap, var(--war-space-xs));
        min-block-size: var(
          --war-copy-button-min-block-size,
          var(--war-control-block-size)
        );
        padding-inline: var(
          --war-copy-button-padding-inline,
          var(--war-control-padding-inline)
        );
        padding-block: var(
          --war-copy-button-padding-block,
          var(--war-space-xs)
        );
        border: var(--war-copy-button-border-width, var(--war-border-width))
          solid var(--war-copy-button-border, var(--war-copy-button-stroke));
        border-radius: var(--war-copy-button-radius, var(--war-radius-md));
        background: var(
          --war-copy-button-background,
          var(--war-copy-button-fill)
        );
        color: var(--war-copy-button-foreground, var(--war-copy-button-text));
        box-shadow: var(
          --war-copy-button-shadow,
          var(--war-elevation-none, none)
        );
        font-family: var(--war-copy-button-font-family, inherit);
        font-size: var(--war-copy-button-font-size, inherit);
        font-weight: var(
          --war-copy-button-font-weight,
          var(--war-font-weight-semibold)
        );
        line-height: var(
          --war-copy-button-line-height,
          var(--war-line-height-normal)
        );
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
        cursor: pointer;
      }
      [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(
            --war-focus-ring-color,
            var(--war-color-focus-ring, var(--_war-cb-focus-ring))
          );
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([writing-mode='vertical-rl']) [part='base'] {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) [part='base'] {
        writing-mode: vertical-lr;
      }
      :host([writing-mode='vertical-rl']) [part='label'],
      :host([writing-mode='vertical-lr']) [part='label'] {
        text-orientation: mixed;
      }
      [part='label'][data-bidi='isolate'],
      [part='preview'][data-bidi='isolate'],
      [part='count'] {
        unicode-bidi: isolate;
      }
      [part='label'][data-bidi='plaintext'],
      [part='preview'][data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      [part='base'][dir='rtl'] ::slotted([data-war-mirror]),
      [part='base'][dir='rtl'] [part='copy-icon'] {
        transform: scaleX(-1);
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      :host([icon-only]) [part='base'] {
        min-inline-size: var(--war-control-block-size);
        padding-inline: var(--war-space-xs);
      }
      :host([size='xs']) [part='base'] {
        font-size: var(
          --war-copy-button-font-size,
          var(--war-font-size-xs, 0.75rem)
        );
        min-block-size: calc(var(--war-control-block-size) * 0.75);
        padding-inline: var(--war-space-xs);
      }
      :host([size='sm']) [part='base'] {
        font-size: var(--war-copy-button-font-size, var(--war-font-size-sm));
      }
      :host([size='lg']) [part='base'] {
        font-size: var(--war-copy-button-font-size, var(--war-font-size-lg));
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([size='xl']) [part='base'] {
        font-size: var(
          --war-copy-button-font-size,
          var(--war-font-size-xl, 1.25rem)
        );
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-md, 1rem)
        );
      }
      :host([data-density='compact']) {
        --war-copy-button-padding-inline: var(--war-space-sm, 0.5rem);
        --war-copy-button-padding-block: var(--war-space-2xs, 0.125rem);
        --war-copy-button-gap: var(--war-space-2xs, 0.125rem);
      }
      :host([data-density='comfortable']) {
        --war-copy-button-padding-inline: var(
          --war-control-padding-inline,
          var(--war-space-md)
        );
        --war-copy-button-padding-block: var(--war-space-xs);
        --war-copy-button-gap: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-copy-button-padding-inline: var(--war-space-lg, 1rem);
        --war-copy-button-padding-block: var(--war-space-sm, 0.5rem);
        --war-copy-button-gap: var(--war-space-sm, 0.5rem);
      }
      [part='label'] {
        min-inline-size: 0;
        overflow-wrap: anywhere;
        text-align: center;
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
      }
      [part='hint'] {
        flex: none;
        box-sizing: border-box;
        max-inline-size: var(--war-copy-button-hint-max-size, 8ch);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.8em;
        font-weight: normal;
        opacity: 0.8;
      }
      [part='copy-icon'],
      [part='error-icon'] {
        display: inline-flex;
        flex: none;
        inline-size: 1em;
        block-size: 1em;
      }
      [part='copy-icon'] svg,
      [part='error-icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      ${toneStyles('copy-button', (color) => `var(--_war-cb-${color})`)}
      ${unsafeCSS(ghostRules())}
      :host([data-war-theme='high-contrast']),
      :host([data-theme='high-contrast']),
      :host(:state(theme-high-contrast)) {
        --war-copy-button-border-width: calc(var(--war-border-width, 1px) * 2);
        --war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'],
      :host([data-theme='high-contrast']) [part='base'],
      :host(:state(theme-high-contrast)) [part='base'] {
        border-color: var(
          --war-copy-button-border,
          var(--war-color-border, var(--_war-cb-border))
        );
      }
      :host([data-war-theme='high-contrast'][data-state~='error'])
        [part='base'],
      :host([data-war-theme='high-contrast'][tone='danger']) [part='base'],
      :host([data-war-theme='high-contrast'][tone='warning']) [part='base'],
      :host(:state(theme-high-contrast)[data-state~='error']) [part='base'] {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-copy-button-text) 25%, transparent)
            0.25rem 0.5rem
        );
      }
      :host([data-state~='selected']) [part='base'],
      :host(:state(selected)) [part='base'] {
        box-shadow: var(
          --war-copy-button-shadow,
          0 0 0 var(--war-focus-width, 2px)
            var(--war-color-focus-ring, var(--_war-cb-focus-ring))
        );
      }
      :host([shape='circle']) [part='base'],
      :host([shape='pill']) [part='base'] {
        border-radius: var(--war-copy-button-radius, 9999px);
      }
      :host([shape='circle'][icon-only]) [part='base'] {
        aspect-ratio: 1;
        padding-inline: 0;
      }
      :host([shape='square']) [part='base'] {
        border-radius: var(--war-copy-button-radius, 0);
      }
      @media (pointer: coarse) {
        :host(:not([inline])) [part='base'] {
          min-block-size: 44px;
          min-inline-size: 44px;
        }
      }
      :host([inline]) {
        display: inline;
        vertical-align: baseline;
      }
      :host([inline]) [part='base'],
      :host([inline][size]) [part='base'] {
        display: inline-flex;
        vertical-align: baseline;
        min-block-size: 0;
        padding-inline: 0.25em;
        font-size: inherit;
        line-height: inherit;
      }
      :host([adornment]) {
        position: absolute;
        inset-inline-end: var(--war-copy-button-adornment-offset, 0.25rem);
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      :host([overlay]) {
        position: absolute;
        inset-block-start: var(
          --war-copy-button-overlay-offset,
          var(--war-space-xs, 0.25rem)
        );
        inset-inline-end: var(
          --war-copy-button-overlay-offset,
          var(--war-space-xs, 0.25rem)
        );
      }
      :host([overlay]),
      :host([reveal-on-hover]) {
        transition: opacity 0.15s;
      }
      :host([overlay]:not([data-revealed]):not(:focus-within)),
      :host([reveal-on-hover]:not([data-revealed]):not(:focus-within)) {
        opacity: 0;
      }
      @media (hover: none) {
        :host([overlay]),
        :host([reveal-on-hover]) {
          opacity: 1 !important;
        }
      }
      @media print {
        :host([overlay]),
        :host([reveal-on-hover]) {
          display: none;
        }
      }
      :host {
        max-inline-size: 100%;
      }
      [part='base'] {
        max-inline-size: 100%;
        flex-wrap: wrap;
      }
      [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([touch-targets]:not([inline])) [part='base'] {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
        padding-block: var(--war-space-xs);
      }
      @media (forced-colors: active) {
        [part='base'] {
          background: ButtonFace;
          color: ButtonText;
          border-color: ButtonText;
        }
        [part='base']:focus-visible {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
        :host([data-state='success']) [part='base'] {
          border-color: Highlight;
        }
        :host([data-state='error']) [part='base'] {
          border-color: Mark;
        }
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
          border: 1px solid ButtonText;
        }
      }
      :host([forced-preview]) [part='base'] {
        background: ButtonFace;
        color: ButtonText;
        border-color: ButtonText;
      }
      :host([forced-preview]) [part='base']:focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
      :host([forced-preview]) [part='base'][aria-disabled='true'] {
        border-color: GrayText;
        color: GrayText;
      }
      :host([forced-preview][data-state='success']) [part='base'] {
        border-color: Highlight;
      }
      :host([forced-preview][data-state='error']) [part='base'] {
        border-color: Mark;
      }
      :host([forced-preview]) [part='tooltip'] {
        background: Canvas;
        color: CanvasText;
        border: 1px solid ButtonText;
      }
      [part='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='base'] {
        position: relative;
      }
      [part='spinner'] {
        flex: none;
        inline-size: 1em;
        block-size: 1em;
        border-radius: 50%;
        background: currentColor;
        animation: war-copy-fade 1.6s ease-in-out infinite;
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        inline-size: 1em;
        block-size: 1em;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      :host([animation='pulse']) [part='icon'] {
        animation: war-copy-pulse
          var(
            --war-copy-button-animation-duration,
            var(--war-duration-slow, 0.4s)
          )
          ease-out;
      }
      :host([animation='draw']) [part='icon'] path {
        stroke-dasharray: 24;
        animation: war-copy-draw
          var(
            --war-copy-button-animation-duration,
            var(--war-duration-slow, 0.4s)
          )
          ease-out;
      }
      @keyframes war-copy-fade {
        50% {
          opacity: 0.25;
        }
      }
      @keyframes war-copy-pulse {
        50% {
          transform: scale(1.35);
        }
      }
      @keyframes war-copy-draw {
        from {
          stroke-dashoffset: 24;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])),
        :host(:not([motion='full'])) [part='icon'],
        :host(:not([motion='full'])) [part='icon'] path,
        :host(:not([motion='full'])) [part='spinner'] {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([motion='reduce']),
      :host([motion='reduce']) [part='icon'],
      :host([motion='reduce']) [part='icon'] path,
      :host([motion='reduce']) [part='spinner'] {
        animation: none !important;
        transition: none !important;
      }
      [part='count'] {
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
        opacity: 0.85;
      }
      :host {
        position: relative;
      }
      .pop {
        position: absolute;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: min(20rem, 80vw);
        pointer-events: none;
      }
      .pop.interactive,
      .pop:has([part='manual']),
      .pop:has([part='confirm']) {
        pointer-events: auto;
      }
      .pop.bottom,
      .pop.top {
        inset-inline-start: 50%;
        translate: -50% 0;
      }
      :host(:dir(rtl)) .pop.bottom,
      :host(:dir(rtl)) .pop.top,
      .pop[dir='rtl'].bottom,
      .pop[dir='rtl'].top {
        translate: 50% 0;
      }
      .pop.bottom {
        inset-block-start: 100%;
        margin-block-start: var(--war-space-xs);
      }
      .pop.top {
        inset-block-end: 100%;
        margin-block-end: var(--war-space-xs);
      }
      .pop.start,
      .pop.end {
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      .pop.start {
        inset-inline-end: 100%;
        margin-inline-end: var(--war-space-xs);
      }
      .pop.end {
        inset-inline-start: 100%;
        margin-inline-start: var(--war-space-xs);
      }
      [part='tooltip'] {
        display: block;
        box-sizing: border-box;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(
          --war-copy-button-tooltip-radius,
          var(--war-radius-md)
        );
        background: var(
          --war-copy-button-tooltip-background,
          var(--war-color-on-surface, var(--_war-cb-on-surface))
        );
        color: var(
          --war-copy-button-tooltip-foreground,
          var(--war-color-surface, var(--_war-cb-surface))
        );
        box-shadow: var(
          --war-copy-button-tooltip-shadow,
          var(--war-elevation-sm, none)
        );
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='preview'] {
        display: block;
        font-family: var(
          --war-copy-button-preview-font-family,
          var(--war-font-mono, monospace)
        );
        color: var(--war-copy-button-preview-color, currentColor);
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
        opacity: 0.85;
      }
      [part='header'] {
        display: block;
        margin-block-end: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='header'][hidden],
      [part='empty'][hidden] {
        display: none;
      }
      [part='empty'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='reason'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='reason'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-variant, inherit);
      }
      [part='manual'] {
        display: block;
        box-sizing: border-box;
        inline-size: min(20rem, 80vw);
        margin-block-start: var(--war-space-xs);
        font: inherit;
        color: initial;
      }
      [part='countdown'] {
        display: inline-block;
        margin-inline-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }
      [part='confirm'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        padding: var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, var(--war-color-on-surface));
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        text-align: start;
      }
      [part='confirm-actions'] {
        display: flex;
        justify-content: flex-end;
        gap: var(--war-space-xs);
      }
      [part='confirm-cancel'],
      [part='confirm-accept'] {
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-sm, var(--war-radius-md));
        font: inherit;
        cursor: pointer;
      }
      [part='confirm-cancel'] {
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='confirm-accept'] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part='list'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      [part='item'] {
        display: grid;
        grid-template-columns: minmax(0, auto) minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--war-space-sm);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, var(--war-color-surface-variant));
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='item-label'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part='item-value'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-family: var(--war-font-mono, monospace);
        font-size: var(--war-font-size-sm);
      }
      [part='item-button'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-copy-button-border, var(--war-copy-button-stroke));
        border-radius: var(--war-copy-button-radius, var(--war-radius-md));
        background: var(
          --war-copy-button-background,
          var(--war-copy-button-fill)
        );
        color: var(--war-copy-button-foreground, var(--war-copy-button-text));
        font: inherit;
        cursor: pointer;
      }
      [part='item-button'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='list-empty'] {
        padding: var(--war-space-sm);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-size: var(--war-font-size-sm);
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-animate='off']) [part='icon'],
      :host([data-animate='off']) [part='icon'] path,
      :host([data-animate='off']) [part='spinner'] {
        animation: none !important;
      }
      :host([data-compact]) [part='hint'] {
        display: none;
      }
      [part='summary'],
      [part='state-message'],
      [part='placeholder'] {
        display: block;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-muted, currentColor);
        margin-block-start: var(--war-space-2xs, 0.125rem);
      }
      :host([invalid]) [part='base'] {
        border-color: var(
          --war-color-error,
          var(--war-color-danger, currentColor)
        );
      }
      [part='diagnostics'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-family: var(--war-font-mono, monospace);
        font-size: var(--war-font-size-xs, 0.75rem);
      }
    `,
  ];

  declare value: string;
  declare for: string | Element | null | undefined;
  declare from: string;
  declare allowPassword: boolean;
  declare format: WarCopyFormat;
  declare html: string;
  declare noSanitize: boolean;
  declare remoteImages: boolean;
  declare image: string | Element | Blob | null | undefined;
  declare delimiter: string;
  declare noFormulaGuard: boolean;
  declare strip: string;
  declare trim: boolean;
  declare language: string;
  declare separator: string;
  declare unique: boolean;
  declare url: string;
  declare currentUrl: boolean;
  declare removeParams: string;
  declare keepHash: boolean;
  declare copySelection: boolean;
  declare maxLength: number;
  declare maxBytes: number;
  declare timeout: number;
  declare allowEmpty: boolean;
  declare noFallback: boolean;
  declare fallback: WarCopyFallback;
  declare mask: WarCopyMask;
  declare clearAfter: number;
  declare confirm: WarCopyConfirmOption;
  declare shortcut: string;
  declare persistKey: string;
  declare items: readonly WarCopyItem[] | undefined;
  declare label: string;
  declare iconOnly: boolean;
  declare loading: boolean;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare size: WarCopySize;
  declare variant: WarCopyVariant | undefined;
  declare shape: WarShape | undefined;
  declare inline: boolean;
  declare adornment: boolean;
  declare overlay: boolean;
  declare revealOnHover: boolean;
  declare tooltipPlacement: WarCopyTooltipPlacement;
  declare tooltipDelay: number;
  declare hint: string;
  declare noIcon: boolean;
  declare private nameTip: boolean;
  declare private parentActive: boolean;
  declare private flipped: boolean;
  declare successDuration: number;
  declare successMessage: string;
  declare successAnnouncement: string;
  declare noManualFallback: boolean;
  declare toast: WarCopyToastPosition | undefined;
  declare showCount: boolean;
  declare animation: WarCopyAnimation;
  declare previewLength: number;
  declare sensitive: boolean;
  declare previewMask: boolean;
  declare disableWhenEmpty: boolean;
  declare disabledReason: string;
  declare showReason: boolean;
  /** Reason of the last failure; undefined when idle or after a success. */
  declare error: WarCopyFailureReason | undefined;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare selected: boolean;
  declare brand: string;
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | undefined;
  declare fontScale: number | undefined;
  declare nonce: string;
  /** Documented frame budget in milliseconds (default 16.67ms for 60fps). */
  declare renderBudget: number;
  /** Maximum points/lines/items kept when summarising large data (0 = unlimited). */
  declare maxPoints: number;
  /** Large dataset reduction method: `none | uniform | head-tail | window`. */
  declare sampling: 'none' | 'uniform' | 'head-tail' | 'window';
  /** Enable windowing over large datasets. */
  declare windowing: boolean;
  /** Starting offset for windowing over large datasets. */
  declare windowStart: number;
  /** Enable animations on incremental updates (respects reduced motion). */
  declare animateUpdates: boolean;
  /** Pause incremental updates and timers until `resume()` is called. */
  declare paused: boolean;
  /** Defer optional heavy parts until the button enters the viewport. */
  declare lazyParts: boolean;
  /** Share ResizeObserver and IntersectionObserver instances across buttons. */
  declare sharedObservers: boolean;
  /** Enable on-demand lazy loading for rare optional features. */
  declare lazy: boolean;
  /** Custom message shown when the copy source is empty. */
  declare emptyMessage: string;
  /** @private Backwards-compatible alias for `emptyMessage` (avoids Blazor `EmptyContent` slot collision). */
  get emptyContent(): string {
    return this.emptyMessage;
  }
  set emptyContent(value: string) {
    this.emptyMessage = value;
  }
  /** Marks the current input as invalid without throwing. */
  declare invalid: boolean;
  /** Custom message shown when the copy source is invalid. */
  declare invalidContent: string;
  /** Marks the current dataset as partial. */
  declare partial: boolean;
  /** Container responsiveness mode: `auto | compact | full | none`. */
  declare resizeMode: 'auto' | 'compact' | 'full' | 'none';
  /** Minimum inline size in pixels before switching to compact detail. */
  declare minSize: number;
  /** Expose `data-testid` attributes and event log (set false in production). */
  declare testHooks: boolean;
  /** Fixed BCP 47 locale for deterministic formatting across environments. */
  declare fixedLocale: string;
  /** Enable the local-only diagnostics panel (off by default in production). */
  declare diagnosticsEnabled: boolean;
  declare private working: boolean;
  declare private count: number;
  declare private tip: string;
  declare private previewShown: string;
  declare private manualText: string;
  declare private isEmpty: boolean;
  declare private drawn: number;
  declare private announcement: string;
  declare private clearRemaining: number;
  declare private confirmOpen: boolean;
  declare private confirmPromptText: string;
  declare private itemStates: Readonly<Record<string, WarCopyState>>;
  declare announceLevel: 'off' | 'brief' | 'verbose';
  declare textAlternative: 'none' | 'assistive' | 'visible';
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare itemPosition: number | undefined;
  declare itemCount: number | undefined;
  declare itemRole:
    'button' | 'menuitem' | 'option' | 'radio' | 'tab' | undefined;
  declare forcedPreview: boolean;
  declare private tooltipOpen: boolean;
  declare locale: string | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare numberingSystem: string | undefined;
  declare date: string | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare numericValue: number | undefined;
  declare bidi: 'isolate' | 'plaintext' | 'none';
  declare abbreviate: number | undefined;
  declare truncateMiddle: number | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare lineHeight: string | undefined;
  declare sortValues: boolean;
  declare collator: Intl.CollatorOptions | undefined;
  declare messages: Readonly<Record<string, unknown>> | undefined;
  declare private partsVisible: boolean;
  declare private compactLayout: boolean;
  declare private lazyPlaceholder: string;
  declare private summaryNotice: string;
  declare private diagnosticsOpen: boolean;

  /** Reference states for visual regression and accessibility audits. */
  static readonly referenceStates: readonly WarCopyReferenceState[] =
    COPY_BUTTON_REFERENCE_STATES;

  /** List of values joined with `separator` (property only). */
  values: readonly unknown[] | undefined;
  /** Rows for `format="tsv" | "csv"` (property only). */
  rows: readonly unknown[][] | undefined;
  /** Extra query parameters merged into `url` (property only). */
  params: Readonly<Record<string, string>> | undefined;
  /** Async or sync content supplier, called at click time (property only). */
  getValue: ((context: WarCopyContext) => string | Promise<string>) | undefined;
  /** Changes the plain text just before it is copied; may be async (property only). */
  transform: ((text: string) => string | Promise<string>) | undefined;
  /** Cancelable sync or async hook called before writing to the clipboard (property only). */
  beforeCopy: WarCopyBeforeHook | undefined;
  /** Optional analytics-free interaction observer callback (property only). */
  interaction: ((detail: WarCopyInteractionDetail) => void) | undefined;
  /** Optional storage override for `persistKey` (defaults to `window.localStorage`; set `null` to disable). */
  storage: Storage | null | undefined;
  /** Per-instance clipboard; defaults to `navigator.clipboard`. Inject a mock in tests. */
  clipboard: WarClipboard | undefined;
  /** Messages by failure reason, overriding the translated defaults (property only). */
  errorMessages: WarCopyErrorMessages | undefined;
  /** Per-instance CSS custom property overrides applied via CSSOM/adopted sheet (property only). */
  declare tokens: Readonly<Record<string, string>> | undefined;
  /** Custom palette object applied to preview and status tokens (property only). */
  declare customPalette: ColorPalette | undefined;
  /** Optional deterministic clock for timers, perf timings and event logs. */
  clock: WarCopyClock | undefined;
  /** Optional lazy feature loader override for tests or custom bundles. */
  lazyFeatureLoader: ((feature: string) => Promise<unknown>) | undefined;

  private static readonly instances = new Set<WarCopyButton>();
  private readonly i18n = new LocalizeController(this, copyButtonMessages);
  private readonly perfTracker = new CopyPerfTracker();
  private readonly resources = new CopyResourceRegistry();
  private readonly lazyManager = new CopyLazyFeatureManager();
  private readonly eventHistory = new CopyEventLog();

  private pending: Promise<WarCopyResult> | undefined;
  private controller: AbortController | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;
  private clearTimer: ReturnType<typeof setTimeout> | undefined;
  private clearIntervalTimer: ReturnType<typeof setInterval> | undefined;
  private clearDeadline = 0;
  private lastCopiedSecret = '';
  private clearDeferredOnVisible = false;
  private stopVisibilityWatch: (() => void) | undefined;
  private stopShortcutWatch: (() => void) | undefined;
  private stopOutsideConfirm: (() => void) | undefined;
  private parsedShortcut: ParsedShortcut | null = null;
  private permissionState: WarCopyPermissionState = 'unknown';
  private permissionStatus: PermissionStatus | undefined;
  private confirmResolver: ((accepted: boolean) => void) | undefined;
  private confirmExecution:
    | {
        resolve: (result: WarCopyResult) => void;
        runNow: () => Promise<WarCopyResult>;
      }
    | undefined;
  private pendingFocus: FocusOptions | undefined;
  private disconnectedDuringWork = false;
  private persistedHydrated = false;
  private hydratingPersist = false;
  private interactionSeq = 0;
  private nextTrigger: 'click' | 'shortcut' | 'api' = 'api';
  private readonly itemTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();
  private flip = false;
  private lastEmpty = false;
  private removeToast: (() => void) | undefined;
  private burstTimer: ReturnType<typeof setTimeout> | undefined;
  private pendingAnnouncements = new Map<string, string>();
  private a11yBaseline: WarCopyA11ySnapshot | undefined;
  private lastChangeSummary = '';
  private warnedMissingLabel = false;
  private tipHovered = false;
  private tipPopHovered = false;
  private tipFocused = false;
  private hadManualFocus = false;
  private attrObserver: MutationObserver | undefined;
  private loadedForLocale: string | undefined;
  private lastLocaleKey: string | undefined;
  private boundaryError: WarCopyErrorBoundaryState =
    createInitialErrorBoundaryState();
  private lastDataSummary: WarCopyDataSummary | undefined;
  private queuedPatch: WarCopyUpdatePatch | undefined;
  private lastObservedSize = { width: -1, height: -1 };
  private stopResizeWatch: (() => void) | undefined;
  private stopIntersectionWatch: (() => void) | undefined;
  private previousFocus: HTMLElement | undefined;
  private lastSeed = 0;

  constructor() {
    super();
    try {
      this.internals = this.attachInternals();
    } catch {
      this.internals = undefined;
    }
    this.value = '';
    this.from = 'auto';
    this.allowPassword = false;
    this.format = 'text';
    this.html = '';
    this.noSanitize = false;
    this.remoteImages = false;
    this.delimiter = '';
    this.noFormulaGuard = false;
    this.strip = '';
    this.trim = false;
    this.language = '';
    this.separator = '\n';
    this.unique = false;
    this.url = '';
    this.currentUrl = false;
    this.removeParams = '';
    this.keepHash = false;
    this.copySelection = false;
    this.maxLength = DEFAULT_MAX_LENGTH;
    this.maxBytes = DEFAULT_MAX_BYTES;
    this.timeout = 0;
    this.allowEmpty = false;
    this.noFallback = false;
    this.fallback = 'auto';
    this.mask = false;
    this.clearAfter = 0;
    this.confirm = false;
    this.shortcut = '';
    this.persistKey = '';
    this.label = '';
    this.iconOnly = false;
    this.loading = false;
    this.disabled = false;
    this.softDisabled = false;
    this.size = 'md';
    this.inline = false;
    this.adornment = false;
    this.overlay = false;
    this.revealOnHover = false;
    this.tooltipPlacement = 'bottom';
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.hint = '';
    this.noIcon = false;
    this.nameTip = false;
    this.parentActive = false;
    this.flipped = false;
    this.working = false;
    this.announcement = '';
    this.successDuration = DEFAULT_SUCCESS_DURATION;
    this.successMessage = '';
    this.successAnnouncement = '';
    this.noManualFallback = false;
    this.showCount = false;
    this.animation = 'none';
    this.previewLength = 0;
    this.sensitive = false;
    this.previewMask = false;
    this.disableWhenEmpty = false;
    this.disabledReason = '';
    this.showReason = false;
    this.count = 0;
    this.tip = '';
    this.previewShown = '';
    this.manualText = '';
    this.isEmpty = false;
    this.drawn = 0;
    this.clearRemaining = 0;
    this.confirmOpen = false;
    this.confirmPromptText = '';
    this.itemStates = {};
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.tooltip = '';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedPreview = false;
    this.tooltipOpen = false;
    this.theme = 'auto';
    this.selected = false;
    this.brand = '';
    this.nonce = '';
    this.bidi = 'isolate';
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.sortValues = false;
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'none';
    this.windowing = false;
    this.windowStart = 0;
    this.animateUpdates = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.emptyMessage = '';
    this.invalid = false;
    this.invalidContent = '';
    this.partial = false;
    this.resizeMode = 'auto';
    this.minSize = 120;
    this.testHooks = true;
    this.fixedLocale = '';
    this.diagnosticsEnabled = false;
    this.partsVisible = true;
    this.compactLayout = false;
    this.lazyPlaceholder = '';
    this.summaryNotice = '';
    this.diagnosticsOpen = false;
  }

  override click(): void {
    this.renderRoot?.querySelector<HTMLElement>('[part=base]')?.click();
  }

  /**
   * Focuses the underlying interactive button. Safe to call before mount or
   * after removal; if called while connecting, focus applies on first render.
   */
  override focus(options?: FocusOptions): void {
    const target =
      this.renderRoot?.querySelector<HTMLElement>('[part=base]') ??
      this.renderRoot?.querySelector<HTMLElement>('[part=item-button]');
    if (target && this.isConnected) {
      this.pendingFocus = undefined;
      try {
        target.focus(options);
      } catch {
        // ignore detached focus errors
      }
      return;
    }
    if (this.isConnected) {
      this.pendingFocus = options ?? {};
    }
  }

  private themeApplied = false;
  private hovered = false;
  private focused = false;
  private stopConfig: (() => void) | undefined;
  private clearInstanceSheet: (() => void) | undefined;

  private readonly onHostPointerEnter = (): void => {
    this.hovered = true;
    this.syncStates();
  };

  private readonly onHostPointerLeave = (): void => {
    this.hovered = false;
    this.syncStates();
  };

  private readonly onHostFocusIn = (): void => {
    this.focused = true;
    this.syncStates();
  };

  private readonly onHostFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    this.focused = next instanceof Node && this.contains(next);
    this.syncStates();
  };

  /** Effective resolved theme (`light | dark | high-contrast`), following nearest region and system preference. */
  get resolvedTheme(): ResolvedCopyTheme {
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches ?? false;
    return resolveCopyTheme(this, this.theme, prefersDark);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disconnectedDuringWork = false;
    WarCopyButton.instances.add(this);
    if (!this.hasAttribute('data-state'))
      this.setAttribute('data-state', this.current);
    this.hydratePersisted();
    this.addEventListener('pointerenter', this.onHostPointerEnter);
    this.addEventListener('pointerleave', this.onHostPointerLeave);
    this.addEventListener('focusin', this.onHostFocusIn);
    this.addEventListener('focusout', this.onHostFocusOut);
    this.stopConfig = WarUIConfig.subscribe(() => {
      this.syncThemeAndDensity();
      this.requestUpdate();
    });
    this.syncThemeAndDensity();
    this.syncStates();
    this.syncReveal();
    this.syncShortcut();
    this.syncObservers();
    if (this.hasUpdated) {
      this.syncAdornment();
      this.syncCustomSheet();
    }
    if (typeof MutationObserver !== 'undefined' && !this.attrObserver) {
      this.attrObserver = new MutationObserver(() => this.requestUpdate());
      this.attrObserver.observe(this, {
        attributes: true,
        attributeFilter: [
          'aria-label',
          'aria-labelledby',
          'aria-describedby',
          'aria-posinset',
          'aria-setsize',
          'aria-level',
          'role',
        ],
      });
    }
  }

  override disconnectedCallback(): void {
    this.disconnectedDuringWork = true;
    WarCopyButton.instances.delete(this);
    this.restoreFocusIfActive();
    this.activeClock.clearTimeout(this.announceTimer!);
    clearTimeout(this.burstTimer);
    this.activeClock.clearTimeout(this.nameTipTimer!);
    this.announceTimer = undefined;
    this.nameTipTimer = undefined;
    this.attrObserver?.disconnect();
    this.attrObserver = undefined;
    this.removeEventListener('pointerenter', this.onHostPointerEnter);
    this.removeEventListener('pointerleave', this.onHostPointerLeave);
    this.removeEventListener('focusin', this.onHostFocusIn);
    this.removeEventListener('focusout', this.onHostFocusOut);
    this.stopConfig?.();
    this.stopConfig = undefined;
    this.clearInstanceSheet?.();
    this.clearInstanceSheet = undefined;
    this.stopWatching?.();
    this.stopAdorning?.();
    this.stopShortcutWatch?.();
    this.stopOutsideConfirm?.();
    this.stopVisibilityWatch?.();
    this.stopResizeWatch?.();
    this.stopIntersectionWatch?.();
    if (this.permissionStatus) {
      this.permissionStatus.onchange = null;
      this.permissionStatus = undefined;
    }
    this.stopWatching =
      this.stopAdorning =
      this.stopShortcutWatch =
      this.stopOutsideConfirm =
      this.stopVisibilityWatch =
      this.stopResizeWatch =
      this.stopIntersectionWatch =
        undefined;
    this.resources.disposeAll();
    this.cancelClearTimer();
    for (const timer of this.itemTimers.values()) clearTimeout(timer);
    this.itemTimers.clear();
    this.dismissConfirm(false);
    this.clearFeedback();
    this.controller?.abort();
    super.disconnectedCallback();
  }

  /**
   * Releases all listeners, timers, observers, pending work and caches.
   * Safe to call multiple times or before removing the element.
   */
  destroy(): void {
    this.restoreFocusIfActive();
    this.activeClock.clearTimeout(this.announceTimer!);
    this.activeClock.clearTimeout(this.nameTipTimer!);
    this.announceTimer = undefined;
    this.nameTipTimer = undefined;
    this.stopWatching?.();
    this.stopAdorning?.();
    this.stopResizeWatch?.();
    this.stopIntersectionWatch?.();
    this.stopWatching =
      this.stopAdorning =
      this.stopResizeWatch =
      this.stopIntersectionWatch =
        undefined;
    this.resources.disposeAll();
    this.clearFeedback();
    this.controller?.abort();
    this.controller = undefined;
    this.queuedPatch = undefined;
    this.lazyManager.reset();
    this.eventHistory.clear();
  }

  private get activeClock(): WarCopyClock {
    return this.clock ?? SYSTEM_CLOCK;
  }

  private restoreFocusIfActive(): void {
    const doc = this.ownerDocument;
    const active = doc?.activeElement;
    let shadowActive: Element | null = null;
    try {
      shadowActive = this.shadowRoot?.activeElement ?? null;
    } catch {
      shadowActive = null;
    }
    if (active === this || shadowActive) {
      if (this.previousFocus?.isConnected) {
        this.previousFocus.focus();
      }
    }
  }

  /** Current frame-budget and render performance metrics. */
  get perf(): WarCopyPerfMetrics {
    return this.perfTracker.snapshot(this.renderBudget);
  }

  /** Summary of the most recent large dataset summarisation, if any. */
  get dataSummary(): WarCopyDataSummary | undefined {
    return this.lastDataSummary;
  }

  /** Structured error boundary state, including `lastGoodValue` and `retryCount`. */
  get errorState(): WarCopyErrorBoundaryState {
    return { ...this.boundaryError };
  }

  /** Derived data state (`ready | empty | loading | partial | invalid`). */
  get dataState(): WarCopyDataState {
    if (this.loading || this.working) return 'loading';
    if (this.invalid) return 'invalid';
    const check = validateCopyInput(this.value);
    if (!check.valid) return 'invalid';
    if (this.partial) return 'partial';
    const hasAltSource = Boolean(
      this.for ||
      this.getValue ||
      this.url ||
      this.currentUrl ||
      this.copySelection ||
      this.html ||
      this.image ||
      (this.values && this.values.length > 0) ||
      (this.rows && this.rows.length > 0),
    );
    if (check.empty && !hasAltSource) return 'empty';
    return 'ready';
  }

  /** Number of tracked active cleanup resources (0 after disconnect/destroy). */
  get activeResources(): number {
    return this.resources.count;
  }

  /** Recent recorded component events (empty when `testHooks` is false). */
  get eventLog(): readonly WarCopyEventLogEntry[] {
    return this.testHooks ? this.eventHistory.list() : [];
  }

  clearEventLog(): void {
    this.eventHistory.clear();
  }

  /**
   * Applies an incremental data patch without rebuilding the DOM.
   * When paused, stores the latest patch and applies it on `resume()`.
   */
  applyUpdate(patch: WarCopyUpdatePatch): void {
    if (this.paused) {
      this.queuedPatch = { ...this.queuedPatch, ...patch };
      return;
    }
    this.perfTracker.recordBatch();
    if (patch.value !== undefined) this.value = patch.value;
    if (patch.label !== undefined) this.label = patch.label;
    if (patch.hint !== undefined) this.hint = patch.hint;
    if (patch.values !== undefined) this.values = patch.values;
    if (patch.rows !== undefined) this.rows = patch.rows;
    if (patch.loading !== undefined) this.loading = patch.loading;
    if (patch.invalid !== undefined) this.invalid = patch.invalid;
    if (patch.partial !== undefined) this.partial = patch.partial;
  }

  /** Pauses incremental updates and feedback timers. */
  pause(): void {
    this.paused = true;
    this.activeClock.clearTimeout(this.feedbackTimer!);
    this.feedbackTimer = undefined;
  }

  /** Resumes incremental updates and flushes any queued patch in one batch. */
  resume(): void {
    this.paused = false;
    if (this.queuedPatch) {
      const pending = this.queuedPatch;
      this.queuedPatch = undefined;
      this.applyUpdate(pending);
    }
  }

  /** Loads an optional rare feature on demand with polite placeholder and fallback. */
  async loadFeature(feature: string): Promise<WarCopyLazyFeatureResult> {
    const loader = this.lazyFeatureLoader ?? defaultLazyFeatureLoader;
    return this.lazyManager.load(feature, loader, (detail) => {
      if (detail.state === 'loading') {
        this.lazyPlaceholder = `Loading ${feature}...`;
        this.say(this.lazyPlaceholder);
      } else if (detail.state === 'loaded') {
        this.lazyPlaceholder = '';
      } else if (detail.state === 'fallback') {
        this.lazyPlaceholder = `${feature} unavailable (using basic mode)`;
        this.say(this.lazyPlaceholder);
      }
      this.recordAndEmit('copy-button-lazy-load', detail);
    });
  }

  getFeatureState(feature: string): WarCopyFeatureState {
    return this.lazyManager.getState(feature);
  }

  /**
   * Captures an error from a custom renderer, formatter or adapter without
   * breaking the component, preserving `lastGoodValue` and notifying the host.
   */
  captureError(source: string, error: unknown): void {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : 'Unexpected copy error';
    this.boundaryError = {
      hasError: true,
      source,
      message,
      error,
      lastGoodValue: this.boundaryError.lastGoodValue || this.value,
      retryCount: this.boundaryError.retryCount,
      timestamp: this.activeClock.now(),
    };
    this.error = 'source';
    this.tip = message;
    this.setState('error', false);
    this.say(message);
    this.recordAndEmit('copy-button-error', {
      source,
      message,
      error,
      lastGoodValue: this.boundaryError.lastGoodValue,
      retryCount: this.boundaryError.retryCount,
    });
  }

  /** Clears the error boundary and retries the copy operation. */
  retry(): Promise<WarCopyResult> {
    this.boundaryError = {
      ...this.boundaryError,
      hasError: false,
      retryCount: this.boundaryError.retryCount + 1,
    };
    this.error = undefined;
    this.reset();
    return this.copy();
  }

  /** Returns a complete, serialisable state snapshot for tests. */
  getState(): WarCopyStateSnapshot {
    return {
      state: this.current,
      dataState: this.dataState,
      valueLength: typeof this.value === 'string' ? this.value.length : 0,
      count: this.count,
      disabled: this.disabled,
      softDisabled: this.softDisabled,
      loading: this.loading || this.working,
      invalid: this.invalid || this.dataState === 'invalid',
      empty: this.isEmpty || this.dataState === 'empty',
      paused: this.paused,
      compact: this.compactLayout || this.resizeMode === 'compact',
      error: this.error,
      errorState: this.errorState,
      perf: this.perf,
      dataSummary: this.lastDataSummary,
      featureStates: this.lazyManager.getAllStates(),
      activeResources: this.resources.count,
    };
  }

  /**
   * Produces a strictly local diagnostics report (never sends data over the
   * network). Off by default in production unless `diagnosticsEnabled` is true.
   */
  diagnostics(options: { seed?: number } = {}): WarCopyDiagnosticsReport {
    const seed = options.seed ?? (this.lastSeed || 1);
    this.lastSeed = seed;
    const perf = this.perf;
    const warnings: string[] = [];
    if (!perf.withinBudget) {
      warnings.push(
        `Last render (${perf.lastRenderMs}ms) exceeded budget (${perf.budgetMs}ms).`,
      );
    }
    if (this.boundaryError.hasError) {
      warnings.push(
        `Error boundary active (${this.boundaryError.source}): ${this.boundaryError.message}`,
      );
    }
    if (this.dataState === 'invalid') {
      warnings.push('Copy input is in an invalid data state.');
    }
    const report: WarCopyDiagnosticsReport = {
      localOnly: true,
      generatedAt: this.activeClock.now(),
      seed,
      state: this.getState(),
      perf,
      observers: getSharedCopyObserverStats(),
      warnings,
      recentEvents: this.eventLog,
      referenceStateCount: COPY_BUTTON_REFERENCE_STATES.length,
    };
    if (this.diagnosticsEnabled) {
      this.recordAndEmit('copy-button-diagnostics', report);
    }
    return report;
  }

  /** Replays a failing diagnostic seed deterministically. */
  replaySeed(seed: number): WarCopyDiagnosticsReport {
    const ref = COPY_BUTTON_REFERENCE_STATES.find((s) => s.seed === seed);
    if (ref) {
      for (const [attr, val] of Object.entries(ref.attributes)) {
        if (val === true) this.setAttribute(attr, '');
        else if (val === false) this.removeAttribute(attr);
        else this.setAttribute(attr, val);
      }
    }
    return this.diagnostics({ seed });
  }

  private recordAndEmit(
    name: string,
    detail: unknown,
    options?: EventInit,
  ): boolean {
    if (this.testHooks) {
      this.eventHistory.record(`war-${name}`, this.activeClock.now(), detail);
    }
    return this.emit(name, detail, options);
  }

  private syncObservers(): void {
    this.stopResizeWatch?.();
    this.stopIntersectionWatch?.();
    this.stopResizeWatch = this.stopIntersectionWatch = undefined;

    if (this.resizeMode !== 'none') {
      const handleSize = ({
        width,
        height,
      }: {
        width: number;
        height: number;
      }): void => {
        if (width === 0 && height === 0) return; // hidden container: do no work
        if (
          width === this.lastObservedSize.width &&
          height === this.lastObservedSize.height
        )
          return;
        this.lastObservedSize = { width, height };
        const compact =
          this.resizeMode === 'compact' ||
          (this.resizeMode === 'auto' && width > 0 && width < this.minSize);
        this.compactLayout = compact;
        this.recordAndEmit('copy-button-resize', { width, height, compact });
      };
      if (this.sharedObservers) {
        const unsub = sharedCopyObservers.observeResize(this, handleSize);
        this.stopResizeWatch = this.resources.track(unsub);
      } else if (typeof ResizeObserver !== 'undefined') {
        const obs = new ResizeObserver((entries) => {
          const rect = entries[0]?.contentRect;
          if (rect) handleSize({ width: rect.width, height: rect.height });
        });
        obs.observe(this);
        this.stopResizeWatch = this.resources.track(() => obs.disconnect());
      }
    }

    if (this.lazyParts) {
      this.partsVisible = false;
      const onVisible = (visible: boolean): void => {
        if (visible && !this.partsVisible) this.partsVisible = true;
      };
      if (this.sharedObservers) {
        const unsub = sharedCopyObservers.observeIntersection(this, onVisible);
        this.stopIntersectionWatch = this.resources.track(unsub);
      } else if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver((entries) => {
          onVisible(Boolean(entries[0]?.isIntersecting));
        });
        obs.observe(this);
        this.stopIntersectionWatch = this.resources.track(() =>
          obs.disconnect(),
        );
      } else {
        this.partsVisible = true;
      }
    } else {
      this.partsVisible = true;
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.perfTracker.beginRender(this.activeClock.now());
    if (changed.has('sampling'))
      this.sampling = enumOr(this.sampling, COPY_SAMPLING_METHODS, 'none');
    if (changed.has('size')) this.size = enumOr(this.size, COPY_SIZES, 'md');
    if (changed.has('theme'))
      this.theme = enumOr(this.theme, COPY_THEMES, 'auto');
    if (changed.has('density') && this.density !== undefined)
      this.density = enumOr(this.density, COPY_DENSITIES, undefined);
    if (changed.has('format'))
      this.format = enumOr(this.format, FORMATS, 'text');
    if (changed.has('fallback'))
      this.fallback = enumOr(this.fallback, FALLBACK_MODES, 'auto');
    if (changed.has('animation'))
      this.animation = enumOr(this.animation, ANIMATIONS, 'none');
    if (changed.has('toast') && this.toast !== undefined)
      this.toast = enumOr(this.toast, TOAST_POSITIONS, undefined);
    if (changed.has('shortcut'))
      this.parsedShortcut = parseShortcut(this.shortcut);
    if (changed.has('persistKey')) {
      this.persistedHydrated = false;
      this.hydratePersisted();
    } else if (
      this.persistedHydrated &&
      !this.hydratingPersist &&
      this.persistKey.trim() &&
      (['format', 'delimiter', 'trim', 'keepHash'] as const).some((k) =>
        changed.has(k),
      )
    ) {
      this.persistSettings();
    }
    if (changed.has('disabled') && this.disabled) this.reset();
    if (this.state !== 'idle' && SOURCE_PROPERTIES.some((k) => changed.has(k)))
      this.expireFeedback(); // the value changed: re-arm without killing clear timer
    if (this.disableWhenEmpty || this.isEmpty) this.checkEmpty();
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('shape') && this.shape !== undefined)
      this.shape = enumOr(this.shape, WAR_SHAPES, undefined);
    if (changed.has('tooltipPlacement'))
      this.tooltipPlacement = enumOr(
        this.tooltipPlacement,
        TOOLTIP_PLACEMENTS,
        'bottom',
      );
    if (changed.has('variant') && this.variant !== undefined) {
      this.variant = enumOr(this.variant, VARIANTS, undefined);
      // `variant` wins over `appearance`; `filled` and `ghost` need none.
      if (this.variant) {
        this.appearance = this.variant === 'outlined' ? 'outlined' : undefined;
      }
    }
    if (changed.has('tooltipPlacement') || changed.has('iconOnly'))
      this.flipped = false;
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'brief');
    if (changed.has('textAlternative'))
      this.textAlternative = enumOr(
        this.textAlternative,
        TEXT_ALTERNATIVES,
        'none',
      );
    if (changed.has('motion'))
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    if (changed.has('itemRole') && this.itemRole !== undefined)
      this.itemRole = enumOr(this.itemRole, ITEM_ROLES, undefined);
    if (changed.has('tooltip') && !this.tooltip.trim()) {
      this.tooltipOpen = false;
    }
    if (changed.has('bidi'))
      this.bidi = enumOr(this.bidi, COPY_BIDI_MODES, 'isolate');
    if (changed.has('writingMode'))
      this.writingMode = enumOr(
        this.writingMode,
        COPY_WRITING_MODES,
        'horizontal-tb',
      );
    if (changed.has('unitSystem') && this.unitSystem !== undefined)
      this.unitSystem = enumOr(this.unitSystem, COPY_UNIT_SYSTEMS, undefined);
    this.syncLocale();
  }

  // ---- secure context, permissions & support (COPY-A04-F01) -----------

  /**
   * True when at least one clipboard path (modern Clipboard API in a secure
   * context, an injected `clipboard`, or an enabled selection fallback) is
   * available in the current environment.
   */
  get supported(): boolean {
    return this.computeSupportStatus().supported;
  }

  /**
   * Checks secure context, iframe embedding, `clipboard-write` permission
   * state and fallback availability. Safe to call in browsers that do not
   * support querying the `clipboard-write` permission.
   */
  async checkSupport(): Promise<WarCopySupportStatus> {
    const win = this.ownerDocument?.defaultView;
    if (!this.clipboard) {
      const { state, status } = await queryClipboardPermission(win);
      this.permissionState = state;
      if (this.permissionStatus && this.permissionStatus !== status) {
        this.permissionStatus.onchange = null;
      }
      if (status) {
        this.permissionStatus = status;
        status.onchange = () => {
          this.permissionState =
            status.state === 'granted' ||
            status.state === 'prompt' ||
            status.state === 'denied'
              ? status.state
              : 'unknown';
          this.requestUpdate();
        };
      }
    }
    return this.computeSupportStatus();
  }

  private computeSupportStatus(): WarCopySupportStatus {
    const doc = this.ownerDocument;
    const win = doc?.defaultView;
    const secureContext = this.clipboard ? true : detectSecureContext(win);
    const iframe = isInIframe(win);
    const clipboardApi = Boolean(
      this.clipboard ||
      (secureContext &&
        typeof win?.navigator?.clipboard?.writeText === 'function'),
    );
    const fallbackAllowed = !this.noFallback && this.fallback !== 'none';
    const fallback = fallbackAllowed && typeof doc?.execCommand === 'function';
    const permission: WarCopyPermissionState = this.clipboard
      ? 'granted'
      : this.permissionState;
    const usableClipboard =
      this.fallback !== 'selection' && clipboardApi && permission !== 'denied';
    const supported = usableClipboard || fallback;
    let reason: WarCopySupportStatus['reason'];
    if (!usableClipboard) {
      if (!secureContext) reason = 'insecure-context';
      else if (permission === 'denied') reason = 'permission-denied';
      else reason = 'unsupported';
    }
    return {
      supported,
      secureContext,
      clipboardApi,
      fallback,
      permission,
      iframe,
      ...(reason ? { reason } : {}),
    };
  }

  // ---- persistence (COPY-A04-F10) -------------------------------------

  private hydratePersisted(): void {
    if (this.persistedHydrated || !this.persistKey.trim()) return;
    this.persistedHydrated = true;
    const saved = loadPersistedSettings(
      this.persistKey,
      this.ownerDocument?.defaultView,
      this.storage,
    );
    if (!saved) return;
    this.hydratingPersist = true;
    try {
      if (saved.format !== undefined) this.format = saved.format;
      if (saved.delimiter !== undefined) this.delimiter = saved.delimiter;
      if (saved.trim !== undefined) this.trim = saved.trim;
      if (saved.keepHash !== undefined) this.keepHash = saved.keepHash;
    } finally {
      this.hydratingPersist = false;
    }
  }

  private persistSettings(): void {
    if (!this.persistKey.trim()) return;
    savePersistedSettings(
      this.persistKey,
      {
        format: this.format,
        delimiter: this.delimiter,
        trim: this.trim,
        keepHash: this.keepHash,
      },
      this.ownerDocument?.defaultView,
      this.storage,
    );
  }

  /** Removes persisted settings for `persistKey` from storage and restores defaults. */
  clearPersisted(): void {
    clearPersistedSettings(
      this.persistKey,
      this.ownerDocument?.defaultView,
      this.storage,
    );
    this.hydratingPersist = true;
    try {
      this.format = 'text';
      this.delimiter = '';
      this.trim = false;
      this.keepHash = false;
    } finally {
      this.hydratingPersist = false;
    }
  }

  // ---- keyboard shortcut (COPY-A04-F06) -------------------------------

  private get isMacPlatform(): boolean {
    const nav = this.ownerDocument?.defaultView?.navigator;
    const uaData = (
      nav as { userAgentData?: { platform?: string } } | undefined
    )?.userAgentData;
    const platform = uaData?.platform ?? nav?.platform ?? nav?.userAgent ?? '';
    return /mac|iphone|ipad|ipod/i.test(platform);
  }

  private get shortcutAriaLabel(): string | undefined {
    return this.parsedShortcut
      ? formatAriaShortcut(this.parsedShortcut, this.isMacPlatform)
      : undefined;
  }

  private syncShortcut(): void {
    this.stopShortcutWatch?.();
    this.stopShortcutWatch = undefined;
    this.parsedShortcut = parseShortcut(this.shortcut);
    if (!this.parsedShortcut || !this.isConnected) return;
    const doc = this.ownerDocument;
    if (!doc) return;
    const listener = (event: KeyboardEvent): void => {
      if (
        !this.parsedShortcut ||
        !this.isConnected ||
        event.defaultPrevented ||
        this.confirmOpen
      ) {
        return;
      }
      if (isTypingTarget(event)) return;
      if (!matchesShortcut(event, this.parsedShortcut, this.isMacPlatform))
        return;
      if (isNativeCopyConflict(this.parsedShortcut, doc)) return;
      if (this.blocked) {
        this.emitInteraction({
          action: 'disabled-attempt',
          result: 'blocked',
          reason: this.isEmpty ? 'empty' : 'disabled',
          trigger: 'shortcut',
        });
        return;
      }
      event.preventDefault();
      this.userInitiated = true;
      this.nextTrigger = 'shortcut';
      void this.copy();
    };
    doc.addEventListener('keydown', listener);
    this.stopShortcutWatch = () => doc.removeEventListener('keydown', listener);
  }

  // ---- analytics-free interaction hook (COPY-A04-F12) -----------------

  private safeEmit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    try {
      return this.emit(name, detail, options);
    } catch {
      return true;
    }
  }

  private emitInteraction(
    info: Omit<
      WarCopyInteractionDetail,
      'format' | 'sensitive' | 'sequence' | 'timestamp'
    > & {
      format?: WarCopyFormat;
      sensitive?: boolean;
    },
  ): void {
    const sensitive = info.sensitive ?? this.isSensitiveFor();
    this.interactionSeq += 1;
    const detail: WarCopyInteractionDetail = {
      action: info.action,
      ...(info.result !== undefined ? { result: info.result } : {}),
      format: info.format ?? this.format,
      ...(info.method !== undefined ? { method: info.method } : {}),
      ...(info.source !== undefined ? { source: info.source } : {}),
      ...(info.reason !== undefined ? { reason: info.reason } : {}),
      trigger: info.trigger,
      sensitive,
      ...(!sensitive && info.length !== undefined
        ? { length: info.length }
        : {}),
      ...(info.itemId !== undefined ? { itemId: info.itemId } : {}),
      sequence: this.interactionSeq,
      timestamp: Date.now(),
    };
    if (typeof this.interaction === 'function') {
      try {
        this.interaction(detail);
      } catch {
        // host callback errors must never break the component
      }
    }
    this.safeEmit('copy-interaction', detail);
  }

  // ---- auto-clear clipboard timer (COPY-A04-F04) ----------------------

  private cancelClearTimer(): void {
    clearTimeout(this.clearTimer);
    clearInterval(this.clearIntervalTimer);
    this.clearTimer = undefined;
    this.clearIntervalTimer = undefined;
    this.clearDeadline = 0;
    this.clearRemaining = 0;
    this.clearDeferredOnVisible = false;
    this.lastCopiedSecret = '';
    this.stopVisibilityWatch?.();
    this.stopVisibilityWatch = undefined;
  }

  private scheduleClear(secretText: string): void {
    this.cancelClearTimer();
    const duration = this.clearAfter;
    if (!Number.isFinite(duration) || duration <= 0) return;
    const ms = Math.max(1, Math.floor(duration));
    this.lastCopiedSecret = secretText;
    this.clearDeadline = Date.now() + ms;
    this.clearRemaining = Math.max(1, Math.ceil(ms / 1000));
    this.clearIntervalTimer = setInterval(() => {
      const remaining = this.clearDeadline - Date.now();
      this.clearRemaining = remaining > 0 ? Math.ceil(remaining / 1000) : 0;
    }, 1000);
    this.clearTimer = setTimeout(() => {
      void this.handleClearElapsed();
    }, ms);
  }

  private async handleClearElapsed(): Promise<void> {
    clearTimeout(this.clearTimer);
    clearInterval(this.clearIntervalTimer);
    this.clearTimer = undefined;
    this.clearIntervalTimer = undefined;
    if (this.disconnectedDuringWork) {
      this.cancelClearTimer();
      return;
    }
    const doc = this.ownerDocument;
    if (doc?.visibilityState === 'hidden') {
      this.clearRemaining = 0;
      this.clearDeferredOnVisible = true;
      this.safeEmit('copy-clear', { cleared: false, reason: 'hidden' });
      this.emitInteraction({
        action: 'clear',
        result: 'canceled',
        reason: 'hidden',
        trigger: 'api',
      });
      this.stopVisibilityWatch?.();
      const onVisible = (): void => {
        if (doc.visibilityState !== 'visible') return;
        this.stopVisibilityWatch?.();
        this.stopVisibilityWatch = undefined;
        if (this.clearDeferredOnVisible) {
          void this.performClipboardClear();
        }
      };
      doc.addEventListener('visibilitychange', onVisible);
      this.stopVisibilityWatch = () =>
        doc.removeEventListener('visibilitychange', onVisible);
      return;
    }
    await this.performClipboardClear();
  }

  private async performClipboardClear(): Promise<void> {
    const expected = this.lastCopiedSecret;
    this.cancelClearTimer();
    const win = this.ownerDocument?.defaultView;
    const clipboard =
      this.clipboard ??
      (detectSecureContext(win) ? win?.navigator?.clipboard : undefined);
    if (clipboard?.readText) {
      try {
        const current = await clipboard.readText();
        if (current !== expected) {
          this.say(this.i18n.message('copyClearSkipped'));
          this.safeEmit('copy-clear', { cleared: false, reason: 'changed' });
          this.emitInteraction({
            action: 'clear',
            result: 'canceled',
            reason: 'changed',
            trigger: 'api',
          });
          return;
        }
      } catch {
        // readText permission may not be granted while writeText works
      }
    }
    if (!clipboard?.writeText) {
      this.say(this.i18n.message('copyClearFailed'));
      this.safeEmit('copy-clear', { cleared: false, reason: 'denied' });
      this.emitInteraction({
        action: 'clear',
        result: 'error',
        reason: 'denied',
        trigger: 'api',
      });
      return;
    }
    try {
      await clipboard.writeText('');
      this.say(this.i18n.message('copyCleared'));
      this.safeEmit('copy-clear', { cleared: true });
      this.emitInteraction({
        action: 'clear',
        result: 'success',
        trigger: 'api',
      });
    } catch (error) {
      this.say(this.i18n.message('copyClearFailed'));
      this.safeEmit('copy-clear', {
        cleared: false,
        reason: 'denied',
        error,
      });
      this.emitInteraction({
        action: 'clear',
        result: 'error',
        reason: 'denied',
        trigger: 'api',
      });
    }
  }

  // ---- confirmation dialog (COPY-A04-F05) -----------------------------

  private dismissConfirm(returnFocus = true): void {
    this.stopOutsideConfirm?.();
    this.stopOutsideConfirm = undefined;
    if (!this.confirmOpen && !this.confirmExecution && !this.confirmResolver)
      return;
    this.confirmOpen = false;
    this.confirmPromptText = '';
    const exec = this.confirmExecution;
    this.confirmExecution = undefined;
    const resolver = this.confirmResolver;
    this.confirmResolver = undefined;
    if (exec) {
      this.emitInteraction({
        action: 'confirm-cancel',
        result: 'canceled',
        reason: 'canceled',
        trigger: this.activeTrigger,
      });
      exec.resolve(this.fail(new CopyFailure('canceled')));
    } else if (resolver) {
      resolver(false);
    }
    if (returnFocus && this.isConnected) {
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
      );
    }
  }

  private readonly cancelConfirm = (): void => {
    this.dismissConfirm(true);
  };

  private readonly acceptConfirm = (): void => {
    this.stopOutsideConfirm?.();
    this.stopOutsideConfirm = undefined;
    const exec = this.confirmExecution;
    this.confirmExecution = undefined;
    this.confirmOpen = false;
    this.confirmPromptText = '';
    if (!exec) return;
    this.emitInteraction({
      action: 'confirm-accept',
      trigger: this.activeTrigger,
    });
    // Call synchronously inside this click handler to preserve user gesture
    void exec.runNow().then(exec.resolve);
  };

  private readonly handleConfirmKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.dismissConfirm(true);
    }
  };

  private openConfirmDialog(
    prompt: string,
    runNow: () => Promise<WarCopyResult>,
  ): Promise<WarCopyResult> {
    this.confirmPromptText = prompt;
    this.confirmOpen = true;
    this.emitInteraction({
      action: 'confirm-open',
      trigger: this.activeTrigger,
    });
    const doc = this.ownerDocument;
    if (doc) {
      const onPointerDown = (event: Event): void => {
        const path =
          typeof event.composedPath === 'function' ? event.composedPath() : [];
        if (!path.includes(this)) this.dismissConfirm(false);
      };
      doc.addEventListener('pointerdown', onPointerDown, true);
      this.stopOutsideConfirm = () =>
        doc.removeEventListener('pointerdown', onPointerDown, true);
    }
    return new Promise<WarCopyResult>((resolve) => {
      this.confirmExecution = { resolve, runNow };
    });
  }

  /** Registers global message overrides for all `war-copy-button` instances in a locale. */
  static setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = copyButtonMessages.register(locale, catalog);
    for (const button of WarCopyButton.instances) {
      button.refreshLocalizedFeedback();
      button.requestUpdate();
    }
    return rejected;
  }

  /** Registers per-instance message overrides, returning any rejected invalid templates. */
  setMessages(
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const accepted: Record<string, unknown> = { ...this.messages };
    const rejected: Record<string, string[]> = {};
    for (const [key, entry] of Object.entries(catalog)) {
      const issues = validateMessage(entry);
      if (issues.length) rejected[key] = issues;
      else accepted[key] = entry;
    }
    this.messages = accepted;
    this.refreshLocalizedFeedback();
    return rejected;
  }

  /** Effective BCP 47 locale: `locale` when valid, else `lang` / page locale. */
  get effectiveLocale(): string {
    return resolveCopyLocale(this.locale) ?? this.i18n.locale;
  }

  /** Effective writing direction (`ltr` or `rtl`), supporting `dir`, `locale`, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir')?.trim().toLowerCase();
    if (explicit === 'ltr' || explicit === 'rtl') return explicit;
    if (explicit === 'auto') {
      const detected = detectCopyDirection(
        this.label || this.textContent || this.value || '',
      );
      if (detected) return detected;
    }
    const own = resolveCopyLocale(this.locale);
    if (own) return resolveDirection(own);
    const inherited = this.parentElement
      ?.closest('[dir]')
      ?.getAttribute('dir')
      ?.trim()
      .toLowerCase();
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return this.direction === 'rtl' ? 'rtl' : this.i18n.direction;
  }

  /** Convenience getter/setter synced with `bidi` (`'isolate' | 'none'`). */
  get isolate(): boolean {
    return this.bidi === 'isolate';
  }
  set isolate(value: boolean) {
    this.bidi = value ? 'isolate' : 'none';
  }

  /** Formatted date derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
  get formattedDate(): string | undefined {
    return formatCopyDate(this.date, {
      locale: this.effectiveLocale,
      dateFormat: this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
    });
  }

  /** Formatted value when currency, unit, numberFormat, numberingSystem, or date is configured. */
  get formattedValue(): string {
    if (
      this.currency ||
      this.unit ||
      this.numberFormat ||
      (this.numberingSystem && this.numericValue !== undefined)
    ) {
      const num =
        this.numericValue !== undefined
          ? this.numericValue
          : parseNormalizedNumber(this.value);
      if (num !== undefined) {
        if (this.currency || this.unit) {
          return formatCopyQuantity(num, {
            locale: this.effectiveLocale,
            currency: this.currency,
            unit: this.unit,
            unitSystem: this.unitSystem,
            numberingSystem: this.numberingSystem,
            numberFormat: this.numberFormat,
          });
        }
        return formatCopyNumber(num, {
          locale: this.effectiveLocale,
          numberingSystem: this.numberingSystem,
          numberFormat: this.numberFormat,
        });
      }
    }
    if (this.date) return this.formattedDate ?? '';
    return this.value;
  }

  /** Sorts a list of items using `Intl.Collator` for this button's active locale. */
  sortItems<T>(
    items: readonly T[],
    getText: (item: T) => string = (item) => String(item),
  ): T[] {
    return sortCopyItemsByLocale(
      items,
      getText,
      this.effectiveLocale,
      this.collator,
    );
  }

  /** Returns an `Intl.Collator` configured for this button's active locale. */
  getCollator(options?: Intl.CollatorOptions): Intl.Collator {
    return createCopyCollator(this.effectiveLocale, options ?? this.collator);
  }

  private t(key: string, values?: MessageValues): string {
    const custom =
      this.messages && Object.hasOwn(this.messages, key)
        ? this.messages[key]
        : undefined;
    const validCustom =
      custom !== undefined && validateMessage(custom).length === 0
        ? (custom as Message)
        : undefined;
    const raw =
      validCustom !== undefined
        ? formatMessage(validCustom, this.effectiveLocale, values)
        : copyButtonMessages.format(key, this.effectiveLocale, values);
    return this.pseudoLocale ? toCopyPseudoLocale(raw) : raw;
  }

  private formatCountDisplay(value: number): string {
    return formatCopyCount(value, 999, {
      locale: this.effectiveLocale,
      numberingSystem: this.numberingSystem,
      numberFormat: this.numberFormat,
    });
  }

  private refreshLocalizedFeedback(): void {
    if (this.current === 'success' && !this.successMessage.trim()) {
      this.tip = this.computeSuccessTip();
    } else if (this.current === 'error' && this.error) {
      this.tip = this.errorMessage(this.error);
    }
  }

  private computeSuccessTip(): string {
    if (this.successMessage.trim()) return this.successMessage.trim();
    if ((this.currency || this.unit) && this.formattedValue)
      return this.t('copyButtonCopiedValue', { value: this.formattedValue });
    if (this.date && this.formattedDate)
      return this.t('copyButtonCopiedAt', { date: this.formattedDate });
    return this.t('copied');
  }

  private syncLocale(): void {
    const locale = this.effectiveLocale;
    const direction = this.resolvedDirection;
    if (locale !== this.loadedForLocale) {
      this.loadedForLocale = locale;
      void copyButtonMessages.load(locale).then(
        () => {
          if (this.isConnected && this.loadedForLocale === locale) {
            this.refreshLocalizedFeedback();
            this.requestUpdate();
          }
        },
        () => {
          /* English catalog stays available */
        },
      );
    }
    const key = `${locale}|${direction}`;
    const previous = this.lastLocaleKey;
    this.lastLocaleKey = key;
    if (previous !== undefined && previous !== key) {
      this.refreshLocalizedFeedback();
      this.emit<WarCopyLocaleChangeDetail>('copy-button-locale-change', {
        locale,
        direction,
      });
      this.say(this.t('copyButtonLocaleChanged', { language: locale }));
    }
  }

  private stopWatching: (() => void) | undefined;
  private stopAdorning: (() => void) | undefined;
  private nameTipTimer: ReturnType<typeof setTimeout> | undefined;

  private syncReveal(): void {
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.parentActive = false;
    if (this.overlay || this.revealOnHover)
      this.stopWatching = this.feature<typeof Adorn>(
        'adorn',
      )?.watchParentActivity(this, (active) => {
        this.parentActive = active;
      });
  }

  /** Grows the end padding of the `for` field so its text clears the adornment. */
  private syncAdornment(): void {
    this.stopAdorning?.();
    this.stopAdorning = undefined;
    if (!this.adornment || !this.for) return;
    try {
      const field = this.resolve(this.for);
      if (field instanceof HTMLElement)
        this.stopAdorning = this.feature<typeof Adorn>(
          'adorn',
        )?.adaptFieldPadding(this, field);
    } catch {
      // unresolved target: copying reports it, the layout just stays as is
    }
  }

  private readonly handleBasePointerEnter = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    if (!this.partsVisible) this.partsVisible = true;
    this.tipHovered = true;
    this.activeClock.clearTimeout(this.nameTipTimer!);
    const delay = Math.max(0, Number(this.tooltipDelay) || 0);
    if (this.tooltip.trim()) {
      if (delay === 0) this.setTooltipOpen(true);
      else
        this.nameTipTimer = this.activeClock.setTimeout(
          () => this.setTooltipOpen(true),
          delay,
        );
      return;
    }
    if (this.iconOnly || this.hasSlotContent('tooltip')) {
      if (delay === 0) this.nameTip = true;
      else
        this.nameTipTimer = this.activeClock.setTimeout(
          () => (this.nameTip = true),
          delay,
        );
    }
  };

  private readonly handleBasePointerLeave = (event: Event): void => {
    this.tipHovered = false;
    this.activeClock.clearTimeout(this.nameTipTimer!);
    const related = (event as PointerEvent).relatedTarget;
    const pop = this.renderRoot?.querySelector('.pop');
    if (related instanceof Node && pop?.contains(related)) {
      this.tipPopHovered = true;
      return;
    }
    this.nameTip = false;
    if (this.tooltip.trim() && !(this.tipFocused && this.showOnFocus)) {
      this.setTooltipOpen(false);
    }
  };

  private readonly handlePopPointerEnter = (): void => {
    this.tipPopHovered = true;
    this.activeClock.clearTimeout(this.nameTipTimer!);
  };

  private readonly handlePopPointerLeave = (event: Event): void => {
    this.tipPopHovered = false;
    const related = (event as PointerEvent).relatedTarget;
    const base = this.renderRoot?.querySelector('[part=base]');
    if (related instanceof Node && base?.contains(related)) return;
    if (
      this.tooltip.trim() &&
      !this.tipHovered &&
      !(this.tipFocused && this.showOnFocus)
    ) {
      this.setTooltipOpen(false);
    }
  };

  private readonly handleBaseFocus = (event: Event): void => {
    const related = (event as FocusEvent).relatedTarget;
    if (related instanceof HTMLElement) this.previousFocus = related;
    if (!this.partsVisible) this.partsVisible = true;
    this.tipFocused = true;
    this.activeClock.clearTimeout(this.nameTipTimer!);
    if (this.tooltip.trim()) {
      if (this.showOnFocus) this.setTooltipOpen(true);
    } else if (this.iconOnly || this.hasSlotContent('tooltip')) {
      this.nameTip = true;
    }
  };

  private readonly handleBaseBlur = (): void => {
    this.tipFocused = false;
    this.activeClock.clearTimeout(this.nameTipTimer!);
    this.nameTip = false;
    if (!this.tipHovered && !this.tipPopHovered) {
      this.setTooltipOpen(false);
    }
  };

  private readonly hideNameTip = (): void => {
    this.activeClock.clearTimeout(this.nameTipTimer!);
    this.nameTip = false;
  };

  private setTooltipOpen(open: boolean): void {
    if (this.tooltipOpen === open) return;
    this.tooltipOpen = open;
    this.emit('copy-button-tooltip-change', { open });
  }

  /** Programmatically open the `tooltip` (when `tooltip` text is set). */
  showTooltip(): void {
    if (this.tooltip.trim()) this.setTooltipOpen(true);
  }

  /** Programmatically dismiss the `tooltip` or icon-only name tip. */
  hideTooltip(): void {
    this.hideNameTip();
    this.setTooltipOpen(false);
  }

  private readonly handleBaseKey = (event: KeyboardEvent): void => {
    const action = resolveKeyAction(event);
    if (action) {
      if (action === 'copy') {
        event.preventDefault();
        this.emit('copy-button-key', { key: event.key, action });
        if (!this.blocked) {
          this.userInitiated = true;
          void this.copy();
        }
        return;
      }
      this.emit('copy-button-key', { key: event.key, action });
      if (this.nameTip) this.hideNameTip();
      if (this.tooltipOpen) this.setTooltipOpen(false);
      if (this.state !== 'idle' || this.manualText) this.reset();
      return;
    }
    const step = directionStep(event.key, this.resolvedDirection);
    if (!step) return;
    const container = this.parentElement?.closest(
      '[role="toolbar"],[role="group"]',
    );
    if (!container) return;
    const peers = [
      ...container.querySelectorAll<WarCopyButton>('war-copy-button'),
    ].filter((item) => !item.disabled);
    const index = peers.indexOf(this);
    if (index === -1 || peers.length < 2) return;
    event.preventDefault();
    const next = peers[(index + step + peers.length) % peers.length];
    next?.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
  };

  /** Keys the button responds to, for help screens. */
  get keymap(): readonly WarCopyKeymapEntry[] {
    return COPY_BUTTON_KEYMAP;
  }

  /** Pointer actions and their keyboard alternatives. */
  get keyboardAlternatives(): readonly WarCopyKeyboardAlternative[] {
    return buildKeyboardAlternatives(
      {
        hasTooltip: Boolean(this.tooltip.trim() || this.iconOnly),
        hasManualPrompt: !this.noManualFallback,
        hasReveal: Boolean(this.overlay || this.revealOnHover),
      },
      (key, values) => this.i18n.message(key, values),
    );
  }

  private visibleSlottedText(): string {
    return [...this.childNodes]
      .filter(
        (node) =>
          (node instanceof Element && !node.hasAttribute('slot')) ||
          (node.nodeType === 3 && node.textContent?.trim()),
      )
      .map((node) => node.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  private hasVisibleContent(): boolean {
    const slotted = [...this.childNodes].filter(
      (node) =>
        (node instanceof Element && !node.hasAttribute('slot')) ||
        (node.nodeType === 3 && node.textContent?.trim()),
    );
    return slotted.length
      ? slotted.some((node) => node.textContent?.trim())
      : !this.iconOnly;
  }

  private resolveComputedLabel(defaultText: string): {
    ariaLabel: string | undefined;
    accessibleName: string;
  } {
    const labelledBy = resolveIdListText(
      this.getRootNode(),
      this.ownerDocument,
      this.getAttribute('aria-labelledby'),
    );
    if (labelledBy) {
      return { ariaLabel: labelledBy, accessibleName: labelledBy };
    }
    const hostAriaLabel = this.getAttribute('aria-label')?.trim() ?? '';
    if (hostAriaLabel) {
      return { ariaLabel: hostAriaLabel, accessibleName: hostAriaLabel };
    }
    const visibleText = this.hasVisibleContent();
    if (this.iconOnly || !visibleText) {
      const name = this.label.trim() || defaultText;
      return { ariaLabel: name, accessibleName: name };
    }
    const accessibleName =
      this.visibleSlottedText() || this.label.trim() || defaultText;
    return { ariaLabel: undefined, accessibleName };
  }

  /** Computed accessible name of the button. */
  get accessibleName(): string {
    return this.resolveComputedLabel(this.i18n.message('copy')).accessibleName;
  }

  private previewSourceText(): string {
    if (this.format === 'image') return '';
    if (this.value) return this.value;
    if (this.url) return this.url;
    if (this.values?.length) return this.readValues();
    if (this.html) return this.html;
    if (this.for) {
      try {
        const el = this.resolve(this.for);
        return this.readElement(el, false, false);
      } catch {
        return '';
      }
    }
    return '';
  }

  /** Full text alternative describing the button, target content and current status. */
  describe(): string {
    const { position, size } = resolveItemPosition(
      this.getAttribute('aria-posinset'),
      this.getAttribute('aria-setsize'),
      this.itemPosition,
      this.itemCount,
    );
    const sensitive = this.isSensitive();
    const raw = sensitive ? '' : this.previewSourceText();
    return computeTextAlternative(
      {
        name: this.accessibleName,
        valuePreview: previewText(raw, 80, false),
        sensitive,
        format: this.format,
        state: this.current,
        blocked: this.blocked,
        loading: this.loading || this.working,
        reasonText: this.reasonText,
        count: this.count,
        showCount: this.showCount,
        position,
        size,
      },
      (key, values) => this.i18n.message(key, values),
    );
  }

  /** Name, value, state and set position for item-level semantics. */
  getItemState(): WarCopyItemState {
    const { position, size } = resolveItemPosition(
      this.getAttribute('aria-posinset'),
      this.getAttribute('aria-setsize'),
      this.itemPosition,
      this.itemCount,
    );
    const role =
      this.itemRole ?? (this.getAttribute('role')?.trim() || 'button');
    return {
      name: this.accessibleName,
      value: this.isSensitive() ? '' : this.previewSourceText(),
      state: this.current,
      disabled: this.blocked,
      busy: this.loading || this.working,
      position,
      size,
      role,
    };
  }

  private takeSnapshot(): WarCopyA11ySnapshot {
    const valueText = this.isSensitive() ? '' : this.previewSourceText();
    return {
      name: this.accessibleName,
      valueText,
      valueLength: valueText.length,
      state: this.current,
      disabled: this.blocked,
      loading: this.loading || this.working,
      count: this.count,
    };
  }

  /** Last summary produced by `describeChanges()`. */
  get changeSummary(): string {
    return this.lastChangeSummary;
  }

  /** Summarise what changed since the last summary (or initial render) and announce it politely. */
  describeChanges(): string {
    const now = this.takeSnapshot();
    const before = this.a11yBaseline ?? now;
    this.a11yBaseline = now;
    const summary = computeChangeSummary(
      before,
      now,
      this.isSensitive(),
      (key, values) => this.i18n.message(key, values),
    );
    this.lastChangeSummary = summary;
    this.emit('copy-button-change-summary', { summary });
    this.announce(summary, 'summary');
    return summary;
  }

  /** Queue a polite live-region announcement; bursts sharing the timer are grouped into one message. */
  announce(message: string, key = message): void {
    if (this.announceLevel === 'off' || !message) return;
    this.pendingAnnouncements.set(key, message);
    clearTimeout(this.burstTimer);
    this.burstTimer = setTimeout(() => {
      const joined = [...this.pendingAnnouncements.values()].join('. ');
      this.pendingAnnouncements.clear();
      if (joined) this.say(joined);
    }, 120);
  }

  private get blocked(): boolean {
    return this.disabled || this.softDisabled || this.loading || this.isEmpty;
  }

  /** Re-reads the source for `disable-when-empty` (also done on every update). */
  private checkEmpty(): void {
    let empty = false;
    if (this.disableWhenEmpty && this.format !== 'image') {
      if (!this.getValue && !this.copySelection) {
        try {
          const { raw } = this.read();
          empty = !isThenable(raw) && !raw.trim() && !this.allowEmpty;
        } catch (error) {
          empty =
            error instanceof CopyFailure && error.reason === 'missing-target';
        }
      }
    } else if (this.disableWhenEmpty) {
      empty = !this.image;
    }
    this.isEmpty = empty;
    if (empty !== this.lastEmpty) {
      this.lastEmpty = empty;
      this.emit('copy-empty-change', { empty });
    }
  }

  /**
   * Returns the feedback to `idle`: clears the check icon, message, toast,
   * preview, manual prompt, confirmation popover, `error` and (by default)
   * any active auto-clear timer. Safe before mount and after removal.
   * `{ count: true }` zeroes the counter; `{ clearPersisted: true }` clears
   * persisted storage; `{ cancelClear: false }` preserves an active clear timer.
   */
  reset(options: WarCopyResetOptions = {}): void {
    this.dismissConfirm(false);
    this.clearFeedback();
    if (options.cancelClear !== false) this.cancelClearTimer();
    if (options.count) this.count = 0;
    if (options.clearPersisted) this.clearPersisted();
    if (Object.keys(this.itemStates).length > 0) {
      for (const timer of this.itemTimers.values()) clearTimeout(timer);
      this.itemTimers.clear();
      this.itemStates = {};
    }
    if (this.state !== 'idle') this.put('idle');
    if (this.disableWhenEmpty) this.checkEmpty();
    this.emitInteraction({
      action: 'reset',
      trigger: 'api',
    });
  }

  /** Internal feedback expiry: does NOT cancel active auto-clear timer or emit reset interaction. */
  private expireFeedback(): void {
    this.clearFeedback();
    if (this.state !== 'idle') this.put('idle');
    if (this.disableWhenEmpty) this.checkEmpty();
  }

  private clearFeedback(): void {
    this.activeClock.clearTimeout(this.feedbackTimer!);
    this.feedbackTimer = undefined;
    this.removeToast?.();
    this.removeToast = undefined;
    this.error = undefined;
    this.tip = '';
    this.previewShown = '';
    this.manualText = '';
  }

  private current: WarCopyState = 'idle';
  private internals: ElementInternals | undefined;
  private manualDetail:
    | {
        detail: WarCopySuccessDetail;
        source: WarCopySource;
        realText: string;
      }
    | undefined;
  private promptFocus = false;
  private userInitiated = false;
  private gesture = false;
  private activeTrigger: 'click' | 'shortcut' | 'api' = 'api';

  /** Feedback state. Read-only: set it through `copy()` and `reset()`. */
  get state(): WarCopyState {
    return this.current;
  }

  private syncThemeAndDensity(): void {
    if (this.theme && this.theme !== 'auto') {
      this.setAttribute('data-war-theme', this.theme);
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
    const resolved = this.resolvedTheme;
    const states = this.internals?.states;
    try {
      for (const name of ['theme-light', 'theme-dark', 'theme-high-contrast'])
        states?.delete(name);
      states?.add(`theme-${resolved}`);
    } catch {
      // CustomStateSet unavailable
    }
    const density: WarCopyDensity | undefined =
      this.density ?? inheritedCopyDensity(this) ?? WarUIConfig.get().density;
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
  }

  private syncCustomSheet(): void {
    const collected: Record<string, string> = {};
    const brandInput = parseBrandInput(this.brand);
    if (brandInput) {
      try {
        Object.assign(collected, createCopyButtonTheme(brandInput).tokens);
      } catch {
        // invalid brand input ignored safely
      }
    }
    const activePalette = this.customPalette ?? this.palette;
    if (activePalette) {
      try {
        Object.assign(collected, paletteThemeTokens(activePalette));
      } catch {
        // unknown palette ignored safely
      }
    }
    if (
      this.fontScale !== undefined &&
      Number.isFinite(this.fontScale) &&
      this.fontScale > 0
    ) {
      Object.assign(collected, buildFontScaleTokens(this.fontScale));
    }
    if (this.tokens) {
      Object.assign(collected, this.tokens);
    }
    const cssText = tokensToCss(':host', collected);
    this.clearInstanceSheet = applyNonceSheet(
      this.shadowRoot ?? this.ownerDocument,
      'war-copy-button-instance',
      cssText,
      this.nonce || undefined,
    );
  }

  private syncStates(): void {
    const modifiers: string[] = [];
    if (this.hovered) modifiers.push('hovered');
    if (this.focused) modifiers.push('focused');
    if (this.selected) modifiers.push('selected');
    if (this.disabled || this.softDisabled) modifiers.push('disabled');
    if (this.loading || this.working) modifiers.push('loading');
    if (this.isEmpty) modifiers.push('empty');

    const states = this.internals?.states;
    try {
      for (const name of COPY_STATES) {
        if (name === 'idle') continue;
        states?.delete(name);
      }
      if (this.current !== 'idle') states?.add(this.current);
      for (const mod of modifiers) states?.add(mod);
    } catch {
      // CustomStateSet is not available everywhere; `data-state` is the fallback
    }

    const combined = [this.current, ...modifiers].join(' ');
    this.setAttribute('data-state', combined);
    const baseEl = this.renderRoot?.querySelector<HTMLElement>('[part=base]');
    if (baseEl) baseEl.setAttribute('data-state', combined);
  }

  private put(state: WarCopyState): void {
    if (state === this.current) return;
    this.current = state;
    this.syncStates();
    this.requestUpdate();
    this.recordAndEmit('copy-state-change', { state });
  }

  private setState(state: WarCopyState, lifetime: boolean): void {
    this.put(state);
    this.drawn += 1; // restarts the animation on rapid repeats
    const duration = Number.isFinite(this.successDuration)
      ? Math.max(0, this.successDuration)
      : DEFAULT_SUCCESS_DURATION;
    this.activeClock.clearTimeout(this.feedbackTimer!);
    this.feedbackTimer = undefined;
    if (lifetime && duration > 0 && !this.paused)
      this.feedbackTimer = this.activeClock.setTimeout(
        () => this.expireFeedback(),
        duration,
      );
  }

  private setItemState(key: string, state: WarCopyState): void {
    const prevTimer = this.itemTimers.get(key);
    if (prevTimer) clearTimeout(prevTimer);
    this.itemStates = { ...this.itemStates, [key]: state };
    const duration = Number.isFinite(this.successDuration)
      ? Math.max(0, this.successDuration)
      : DEFAULT_SUCCESS_DURATION;
    if (state !== 'idle' && duration > 0) {
      const timer = setTimeout(() => {
        this.itemTimers.delete(key);
        const next = { ...this.itemStates };
        delete next[key];
        this.itemStates = next;
      }, duration);
      this.itemTimers.set(key, timer);
    }
  }

  private resolveItemOverride(
    target?: string | number | NormalizedCopyItem,
  ): { item: WarCopyItem; key: string; index: number } | undefined {
    if (!this.items) return undefined;
    if (target && typeof target === 'object') {
      return { item: target.item, key: target.key, index: target.index };
    }
    const normalized = normalizeCopyItems(this.items);
    if (typeof target === 'number') {
      const found = normalized[target];
      return found
        ? { item: found.item, key: found.key, index: found.index }
        : undefined;
    }
    if (typeof target === 'string') {
      const found = normalized.find(
        (entry) => entry.item.id === target || entry.key === target,
      );
      return found
        ? { item: found.item, key: found.key, index: found.index }
        : undefined;
    }
    const first = normalized.find((entry) => !entry.item.disabled);
    return first
      ? { item: first.item, key: first.key, index: first.index }
      : undefined;
  }

  /**
   * Reads the source and writes it to the clipboard. Never rejects: the
   * promise resolves with a result object. Concurrent calls share one run
   * (double clicks do not copy twice). Safe before mount and after removal.
   * The clipboard is invoked synchronously for synchronous sources, so call
   * this from a user gesture.
   */
  copy(targetItem?: string | number): Promise<WarCopyResult> {
    if (this.pending) return this.pending;
    if (this.blocked) return Promise.resolve({ ok: false, reason: 'disabled' });
    const itemOverride =
      this.items !== undefined
        ? this.resolveItemOverride(targetItem)
        : undefined;
    if (this.items !== undefined && !itemOverride) {
      return Promise.resolve(this.fail(new CopyFailure('empty')));
    }
    if (itemOverride?.item.disabled) {
      return Promise.resolve({ ok: false, reason: 'disabled' });
    }
    return this.startCopy(itemOverride);
  }

  private startCopy(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    if (this.pending) return this.pending;
    this.disconnectedDuringWork = false;
    this.gesture = this.userInitiated;
    this.userInitiated = false;
    this.activeTrigger = this.nextTrigger;
    this.nextTrigger = 'api';
    this.working = true;
    this.announcement = '';
    this.clearFeedback();
    if (this.state !== 'idle') this.put('idle');
    this.pending = this.run(itemOverride).finally(() => {
      this.pending = undefined;
      this.working = false;
    });
    return this.pending;
  }

  private activeMask(item?: WarCopyItem): WarCopyMask {
    if (item && item.mask !== undefined) return item.mask;
    return this.mask;
  }

  private isSensitiveFor(item?: WarCopyItem): boolean {
    return Boolean(
      item?.sensitive || item?.mask || this.mask || this.isSensitive(),
    );
  }

  private activeFormat(item?: WarCopyItem): WarCopyFormat {
    return item?.format
      ? enumOr(item.format, FORMATS, this.format)
      : this.format;
  }

  private run(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    const confirmOpt = this.confirm;
    if (typeof confirmOpt === 'function') {
      const fmt = this.activeFormat(itemOverride?.item);
      const src: WarCopySource = itemOverride ? 'item' : 'value';
      const ctx: WarCopyConfirmContext = {
        format: fmt,
        source: src,
        sensitive: this.isSensitiveFor(itemOverride?.item),
        ...(itemOverride?.item.id ? { itemId: itemOverride.item.id } : {}),
      };
      this.emitInteraction({
        action: 'confirm-open',
        format: fmt,
        sensitive: ctx.sensitive,
        itemId: itemOverride?.item.id,
        trigger: this.activeTrigger,
      });
      let decision: boolean | Promise<boolean>;
      try {
        decision = confirmOpt(ctx);
      } catch {
        this.emitInteraction({
          action: 'confirm-cancel',
          result: 'canceled',
          reason: 'canceled',
          format: fmt,
          sensitive: ctx.sensitive,
          itemId: itemOverride?.item.id,
          trigger: this.activeTrigger,
        });
        return Promise.resolve(
          this.fail(new CopyFailure('canceled'), undefined, itemOverride),
        );
      }
      if (!isThenable(decision)) {
        if (!decision) {
          this.emitInteraction({
            action: 'confirm-cancel',
            result: 'canceled',
            reason: 'canceled',
            format: fmt,
            sensitive: ctx.sensitive,
            itemId: itemOverride?.item.id,
            trigger: this.activeTrigger,
          });
          return Promise.resolve(
            this.fail(new CopyFailure('canceled'), undefined, itemOverride),
          );
        }
        this.emitInteraction({
          action: 'confirm-accept',
          format: fmt,
          sensitive: ctx.sensitive,
          itemId: itemOverride?.item.id,
          trigger: this.activeTrigger,
        });
        return this.executePlanAndWrite(itemOverride);
      }
      return Promise.resolve(decision)
        .then((accepted) => {
          if (this.disconnectedDuringWork || !accepted) {
            this.emitInteraction({
              action: 'confirm-cancel',
              result: 'canceled',
              reason: 'canceled',
              format: fmt,
              sensitive: ctx.sensitive,
              itemId: itemOverride?.item.id,
              trigger: this.activeTrigger,
            });
            return this.fail(
              new CopyFailure('canceled'),
              undefined,
              itemOverride,
            );
          }
          this.emitInteraction({
            action: 'confirm-accept',
            format: fmt,
            sensitive: ctx.sensitive,
            itemId: itemOverride?.item.id,
            trigger: this.activeTrigger,
          });
          return this.executePlanAndWrite(itemOverride);
        })
        .catch(() => {
          this.emitInteraction({
            action: 'confirm-cancel',
            result: 'canceled',
            reason: 'canceled',
            format: fmt,
            sensitive: ctx.sensitive,
            itemId: itemOverride?.item.id,
            trigger: this.activeTrigger,
          });
          return this.fail(
            new CopyFailure('canceled'),
            undefined,
            itemOverride,
          );
        });
    }

    if (
      confirmOpt === true ||
      (typeof confirmOpt === 'string' && confirmOpt.trim().length > 0)
    ) {
      const prompt =
        typeof confirmOpt === 'string' && confirmOpt.trim()
          ? confirmOpt.trim()
          : this.i18n.message('copyConfirmPrompt');
      return this.openConfirmDialog(prompt, () =>
        this.executePlanAndWrite(itemOverride),
      );
    }

    return this.executePlanAndWrite(itemOverride);
  }

  private executePlanAndWrite(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    let plan: Plan;
    try {
      plan = this.plan(itemOverride?.item);
    } catch (error) {
      return Promise.resolve(this.fail(error, undefined, itemOverride));
    }

    const fmt = this.activeFormat(itemOverride?.item);
    const hasHook = typeof this.beforeCopy === 'function';

    // Synchronous path for war-copy-before + sync beforeCopy (preserves user gesture!)
    if (typeof plan.text === 'string') {
      try {
        const beforeEvent: WarCopyBeforeEventDetail = {
          value: plan.text,
          text: plan.text,
          html: typeof plan.html === 'string' ? plan.html : undefined,
          format: fmt,
          source: plan.source,
          language: this.language,
        };
        if (!this.safeEmit('copy-before', beforeEvent, { cancelable: true })) {
          throw new CopyFailure('canceled');
        }
        const eventText =
          beforeEvent.value !== plan.text
            ? beforeEvent.value
            : beforeEvent.text;
        if (eventText !== plan.text || beforeEvent.html !== plan.html) {
          plan = this.applyHookOverride(plan, eventText, beforeEvent.html, fmt);
        }
        if (hasHook) {
          const hookOut = this.invokeBeforeCopy(plan, fmt);
          if (isThenable(hookOut)) {
            return hookOut
              .then((nextPlan) => {
                if (this.disconnectedDuringWork)
                  throw new CopyFailure('canceled');
                return this.dispatchAndWrite(nextPlan, fmt, itemOverride);
              })
              .catch((error: unknown) => this.fail(error, plan, itemOverride));
          }
          plan = hookOut;
        }
        return this.dispatchAndWrite(plan, fmt, itemOverride);
      } catch (error) {
        return Promise.resolve(this.fail(error, plan, itemOverride));
      }
    }

    // Async source + beforeCopy hook: resolve source first so hook sees the text
    if (hasHook) {
      return Promise.resolve(plan.settled)
        .then(async () => {
          if (this.disconnectedDuringWork) throw new CopyFailure('canceled');
          const resolvedText = await plan.text;
          const resolvedHtml =
            plan.html !== undefined ? await plan.html : undefined;
          let syncPlan: Plan = {
            ...plan,
            text: resolvedText,
            html: resolvedHtml,
            settled: Promise.resolve({
              text: resolvedText,
              html: resolvedHtml,
            }),
          };
          const beforeEvent: WarCopyBeforeEventDetail = {
            value: resolvedText,
            text: resolvedText,
            html: resolvedHtml,
            format: fmt,
            source: plan.source,
            language: this.language,
          };
          if (
            !this.safeEmit('copy-before', beforeEvent, { cancelable: true })
          ) {
            throw new CopyFailure('canceled');
          }
          const eventText =
            beforeEvent.value !== resolvedText
              ? beforeEvent.value
              : beforeEvent.text;
          if (eventText !== resolvedText || beforeEvent.html !== resolvedHtml) {
            syncPlan = this.applyHookOverride(
              syncPlan,
              eventText,
              beforeEvent.html,
              fmt,
            );
          }
          const nextPlan = await this.invokeBeforeCopy(syncPlan, fmt);
          if (this.disconnectedDuringWork) throw new CopyFailure('canceled');
          return this.dispatchAndWrite(nextPlan, fmt, itemOverride);
        })
        .catch((error: unknown) => this.fail(error, plan, itemOverride));
    }

    return this.dispatchAndWrite(plan, fmt, itemOverride);
  }

  private applyHookOverride(
    plan: Plan,
    nextText: unknown,
    nextHtml: unknown,
    fmt: WarCopyFormat,
  ): Plan {
    if (typeof nextText !== 'string') return plan;
    let htmlOut =
      typeof nextHtml === 'string'
        ? nextHtml
        : typeof plan.html === 'string'
          ? plan.html
          : undefined;
    let textOut = nextText;
    if (fmt === 'html' && typeof nextHtml === 'string') {
      const view = this.ownerDocument?.defaultView;
      if (view && !this.noSanitize) {
        const sanitized = sanitizeHtml(view, nextHtml, {
          remoteImages: this.remoteImages,
          base: this.ownerDocument.baseURI,
        });
        htmlOut = sanitized.html;
        if (nextText === (typeof plan.text === 'string' ? plan.text : '')) {
          textOut = sanitized.text;
        }
      }
    }
    const size = Math.max(textOut.length, htmlOut?.length ?? 0);
    if (!size && !this.allowEmpty) throw new CopyFailure('empty');
    if (size > this.charLimit) throw new CopyFailure('too-large');
    const finished: Finished = { text: textOut, html: htmlOut };
    return {
      ...plan,
      text: textOut,
      html: htmlOut,
      settled: Promise.resolve(finished),
    };
  }

  private invokeBeforeCopy(plan: Plan, fmt: WarCopyFormat): Later<Plan> {
    const hook = this.beforeCopy;
    if (typeof hook !== 'function') return plan;
    const currentText = typeof plan.text === 'string' ? plan.text : '';
    const currentHtml = typeof plan.html === 'string' ? plan.html : undefined;
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const ctx: WarCopyBeforeContext = {
      value: currentText,
      text: currentText,
      html: currentHtml,
      format: fmt,
      source: plan.source,
      language: this.language,
      signal: controller.signal,
    };
    const interpret = (result: WarCopyBeforeResult): Plan => {
      if (result === false) throw new CopyFailure('canceled');
      if (typeof result === 'string') {
        return this.applyHookOverride(plan, result, currentHtml, fmt);
      }
      if (result && typeof result === 'object') {
        if (result.cancel) throw new CopyFailure('canceled');
        const nextText =
          typeof result.value === 'string'
            ? result.value
            : typeof result.text === 'string'
              ? result.text
              : currentText;
        const nextHtml =
          typeof result.html === 'string' ? result.html : currentHtml;
        if (nextText !== currentText || nextHtml !== currentHtml) {
          return this.applyHookOverride(plan, nextText, nextHtml, fmt);
        }
      }
      return plan;
    };

    let rawResult: WarCopyBeforeResult | Promise<WarCopyBeforeResult>;
    try {
      rawResult = hook(ctx);
    } catch (error) {
      throw error instanceof CopyFailure
        ? error
        : new CopyFailure('before-copy', error);
    }
    if (!isThenable(rawResult)) return interpret(rawResult);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const task = Promise.resolve(rawResult);
    const guarded =
      this.timeout > 0
        ? Promise.race([
            task,
            new Promise<never>((_, reject) => {
              timer = setTimeout(() => {
                controller.abort();
                reject(new CopyFailure('timeout'));
              }, this.timeout);
            }),
          ])
        : task;

    return guarded
      .then(interpret)
      .catch((error: unknown) => {
        throw error instanceof CopyFailure
          ? error
          : new CopyFailure('before-copy', error);
      })
      .finally(() => clearTimeout(timer));
  }

  private dispatchAndWrite(
    plan: Plan,
    fmt: WarCopyFormat,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): Promise<WarCopyResult> {
    try {
      const maskCfg = this.activeMask(itemOverride?.item);
      const isMasked = Boolean(maskCfg);
      const rawSyncText = typeof plan.text === 'string' ? plan.text : undefined;
      const reportedSyncText =
        rawSyncText !== undefined
          ? isMasked
            ? maskValue(rawSyncText, maskCfg)
            : rawSyncText
          : undefined;
      const detail: WarCopyDetail = {
        text: reportedSyncText,
        value: reportedSyncText,
        html:
          !isMasked && typeof plan.html === 'string' ? plan.html : undefined,
        format: fmt,
        source: plan.source,
        language: this.language,
        masked: isMasked,
        ...(itemOverride
          ? {
              itemId: itemOverride.item.id ?? itemOverride.key,
              itemIndex: itemOverride.index,
            }
          : {}),
      };
      if (!this.recordAndEmit('copy', detail, { cancelable: true }))
        throw new CopyFailure('canceled');
      const written = this.write(plan);
      return written
        .then(async (done) => {
          const final = (await plan.settled) as Finished | undefined;
          if (this.disconnectedDuringWork) {
            return this.fail(new CopyFailure('canceled'), plan, itemOverride);
          }
          const realText = final?.text ?? (await plan.text);
          const reportedText = isMasked
            ? maskValue(realText, maskCfg)
            : realText;
          const success: WarCopySuccessDetail = {
            ...detail,
            text: reportedText,
            value: reportedText,
            html: isMasked ? undefined : (final?.html ?? detail.html),
            masked: isMasked,
            ...done,
            fallback: done.method === 'legacy',
            result: 'success',
            timestamp: Date.now(),
          };
          this.boundaryError = {
            ...this.boundaryError,
            hasError: false,
            lastGoodValue: success.text,
          };
          this.recordAndEmit('copy-success', success);
          this.succeed(success, plan.source, realText, itemOverride);
          this.emitInteraction({
            action: this.activeTrigger === 'shortcut' ? 'shortcut' : 'copy',
            result: 'success',
            format: fmt,
            method: done.method,
            source: plan.source,
            trigger: this.activeTrigger,
            sensitive: this.isSensitiveFor(itemOverride?.item),
            length: realText.length,
            itemId: itemOverride?.item.id ?? itemOverride?.key,
          });
          const result: WarCopyResult = { ok: true, ...success };
          return result;
        })
        .catch((error: unknown) => this.fail(error, plan, itemOverride));
    } catch (error) {
      return Promise.resolve(this.fail(error, plan, itemOverride));
    }
  }

  private succeed(
    detail: WarCopySuccessDetail,
    source: WarCopySource,
    realText: string,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): void {
    this.count += 1;
    this.tip = this.computeSuccessTip();
    const maskCfg = this.activeMask(itemOverride?.item);
    if (source === 'image') {
      this.previewShown = '';
    } else if (maskCfg && this.previewLength > 0) {
      this.previewShown = maskValue(realText, maskCfg);
    } else {
      this.previewShown = previewText(
        realText,
        this.previewLength,
        this.previewMask || this.isSensitiveFor(itemOverride?.item),
      );
    }
    if (itemOverride) {
      this.setItemState(itemOverride.key, 'success');
    }
    this.setState('success', true);
    this.notify(this.tip);
    let baseAnnouncement = this.successAnnouncement.trim();
    if (!baseAnnouncement) {
      if (this.unit && !this.successMessage.trim()) {
        const num =
          this.numericValue !== undefined
            ? this.numericValue
            : parseNormalizedNumber(this.value);
        if (num !== undefined) {
          const longUnit = formatCopyQuantity(num, {
            locale: this.effectiveLocale,
            unit: this.unit,
            unitSystem: this.unitSystem,
            numberingSystem: this.numberingSystem,
            numberFormat: this.numberFormat,
            unitDisplay: 'long',
          });
          baseAnnouncement = this.t('copyButtonCopiedValue', {
            value: longUnit,
          });
        }
      }
      if (!baseAnnouncement) baseAnnouncement = this.tip;
    }
    const verboseAnnouncement =
      this.announceLevel === 'verbose' && !this.successAnnouncement.trim()
        ? `${baseAnnouncement}. ${this.describe()}`
        : baseAnnouncement;
    const announcement = itemOverride
      ? `${itemOverride.item.label}: ${verboseAnnouncement}`
      : verboseAnnouncement;
    this.say(announcement);
    if (this.clearAfter > 0 && source !== 'image') {
      this.scheduleClear(realText);
    }
  }

  /** Explicit `sensitive`, or a password source (always implied). */
  private isSensitive(): boolean {
    if (this.sensitive) return true;
    try {
      return !!this.for && isPasswordField(this.resolve(this.for));
    } catch {
      return false;
    }
  }

  private fail(
    error: unknown,
    plan?: Plan,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): WarCopyResult {
    const failure =
      error instanceof CopyFailure ? error : new CopyFailure('source', error);
    const blocked =
      failure.reason === 'denied' || failure.reason === 'unsupported';
    const isSensitive = this.isSensitiveFor(itemOverride?.item);
    const manual =
      blocked &&
      !this.noManualFallback &&
      typeof plan?.text === 'string' &&
      plan.text !== '' &&
      plan.source !== 'image' &&
      !isSensitive;
    const fmt = this.activeFormat(itemOverride?.item);
    const detail: WarCopyErrorDetail = {
      reason: failure.reason,
      error: failure.cause,
      manual,
      format: fmt,
      result: failure.reason === 'canceled' ? 'canceled' : 'error',
      timestamp: Date.now(),
      ...(itemOverride
        ? {
            itemId: itemOverride.item.id ?? itemOverride.key,
            itemIndex: itemOverride.index,
          }
        : {}),
    };
    const message = this.errorMessage(failure.reason);
    this.error = failure.reason;
    this.tip = message;
    this.previewShown = '';
    this.manualText = manual ? (plan?.text as string) : '';
    this.manualDetail =
      manual && plan
        ? {
            source: plan.source,
            realText: plan.text as string,
            detail: {
              text: plan.text as string,
              value: plan.text as string,
              format: fmt,
              source: plan.source,
              language: this.language,
              masked: false,
              method: 'legacy',
              fallback: true,
              degraded: false,
              result: 'success',
              timestamp: Date.now(),
            },
          }
        : undefined;
    this.promptFocus = manual && this.gesture;
    if (itemOverride) {
      this.setItemState(itemOverride.key, 'error');
    }
    this.setState('error', !manual);
    this.recordAndEmit('copy-error', detail);
    if (failure.reason === 'transform' || failure.reason === 'source') {
      this.boundaryError = {
        hasError: true,
        source: failure.reason,
        message,
        error: failure.cause,
        lastGoodValue: this.boundaryError.lastGoodValue || this.value,
        retryCount: this.boundaryError.retryCount,
        timestamp: this.activeClock.now(),
      };
      this.recordAndEmit('copy-button-error', {
        source: failure.reason,
        message,
        error: failure.cause,
        lastGoodValue: this.boundaryError.lastGoodValue,
        retryCount: this.boundaryError.retryCount,
      });
    }
    this.emitInteraction({
      action: this.activeTrigger === 'shortcut' ? 'shortcut' : 'copy',
      result: failure.reason === 'canceled' ? 'canceled' : 'error',
      format: fmt,
      source: plan?.source,
      reason: failure.reason,
      trigger: this.activeTrigger,
      sensitive: isSensitive,
      itemId: itemOverride?.item.id ?? itemOverride?.key,
    });
    this.notify(message);
    const announcement =
      this.announceLevel === 'verbose' && manual
        ? this.i18n.message('copyButtonPromptOpened')
        : message;
    this.say(announcement);
    return { ok: false, ...detail };
  }

  private errorMessage(reason: WarCopyFailureReason): string {
    const custom = this.errorMessages?.[reason];
    if (typeof custom === 'string' && custom.trim()) return custom;
    if (
      reason === 'unsupported' &&
      !this.clipboard &&
      !detectSecureContext(this.ownerDocument?.defaultView)
    ) {
      return this.i18n.message('copyInsecureContext');
    }
    const key =
      reason === 'denied'
        ? 'copyDenied'
        : reason === 'unsupported'
          ? 'copyUnsupported'
          : reason === 'empty'
            ? 'copyEmpty'
            : 'copyFailed';
    return this.t(key);
  }

  private notify(text: string): void {
    this.removeToast?.();
    this.removeToast = this.toast
      ? this.feature<typeof Toast>('toast')?.showToast(
          this.ownerDocument,
          text,
          this.toast,
          this.successDuration,
          { owner: this, nonce: this.nonce || undefined },
        )
      : undefined;
  }

  private say(text: string): void {
    if (this.announceLevel === 'off' || !text) {
      if (this.announceLevel === 'off') this.announcement = '';
      return;
    }
    // Alternate a trailing no-break space so an identical repeat still changes the live region.
    this.flip = !this.flip;
    this.announcement = this.flip ? text : `${text}\u00A0`;
    this.emit('copy-button-announce', { message: text });
    this.activeClock.clearTimeout(this.announceTimer!);
    this.announceTimer = this.activeClock.setTimeout(
      () => (this.announcement = ''),
      3000,
    );
  }

  // ---- reading --------------------------------------------------------

  private get charLimit(): number {
    return Number.isFinite(this.maxLength) && this.maxLength > 0
      ? this.maxLength
      : DEFAULT_MAX_LENGTH;
  }

  private get byteLimit(): number {
    return Number.isFinite(this.maxBytes) && this.maxBytes > 0
      ? this.maxBytes
      : DEFAULT_MAX_BYTES;
  }

  /** Builds what to write. Synchronous sources produce plain strings. */
  private plan(item?: WarCopyItem): Plan {
    const fmt = this.activeFormat(item);
    if (!item && fmt === 'image') return this.planImage();
    this.lastDataSummary = undefined;
    this.summaryNotice = '';
    const { raw, source } = item
      ? { raw: toText(item.value), source: 'item' as WarCopySource }
      : this.read();
    const alreadySummarized = this.lastDataSummary !== undefined;
    const finished = isThenable(raw)
      ? Promise.resolve(raw).then((value) =>
          this.finish(value, fmt, alreadySummarized),
        )
      : this.finish(raw, fmt, alreadySummarized);
    if (isThenable(finished)) {
      const settled = Promise.resolve(finished);
      settled.catch(() => undefined); // reported through write()
      const text = settled.then((f) => f.text);
      text.catch(() => undefined);
      const rich =
        fmt === 'html' ? settled.then((f) => f.html ?? '') : undefined;
      rich?.catch(() => undefined);
      return { source, settled, text, html: rich };
    }
    return {
      source,
      settled: Promise.resolve(finished),
      text: finished.text,
      html: finished.html,
    };
  }

  private planImage(): Plan {
    const source = this.image;
    if (!source) throw new CopyFailure('missing-target');
    const check = (blob: Blob): Blob => {
      if (blob.type !== 'image/png') throw new CopyFailure('invalid');
      if (!blob.size) throw new CopyFailure('empty');
      if (blob.size > this.byteLimit) throw new CopyFailure('too-large');
      return blob;
    };
    const image: Later<Blob> =
      source instanceof Blob
        ? check(source)
        : this.imageBlob(this.resolve(source)).then(check);
    const settled = Promise.resolve(image).then(() => undefined);
    settled.catch(() => undefined);
    return { source: 'image', text: this.value, image, settled };
  }

  /** Cleans, sanitises, transforms and validates one raw string. */
  private finish(
    raw: string,
    fmt: WarCopyFormat = this.format,
    alreadySummarized = false,
  ): Later<Finished> {
    let text = raw;
    let htmlOut: string | undefined;
    if (fmt === 'html') {
      const view = this.ownerDocument.defaultView;
      if (!view) throw new CopyFailure('unsupported');
      if (this.noSanitize) {
        htmlOut = raw;
        text =
          new view.DOMParser().parseFromString(raw, 'text/html').body
            .textContent ?? '';
      } else {
        ({ html: htmlOut, text } = sanitizeHtml(view, raw, {
          remoteImages: this.remoteImages,
          base: this.ownerDocument.baseURI,
        }));
      }
    } else if (fmt === 'text') {
      text = this.cleanCode(text);
    }
    if (
      !alreadySummarized &&
      this.maxPoints > 0 &&
      (this.sampling !== 'none' || this.windowing)
    ) {
      const reduced = summarizeLargeText(text, {
        maxPoints: this.maxPoints,
        sampling: this.sampling,
        windowing: this.windowing,
        windowStart: this.windowStart,
      });
      text = reduced.text;
      this.lastDataSummary = reduced.summary;
      this.summaryNotice = reduced.summary.summaryText;
    }
    const done = (result: unknown): Finished => {
      if (typeof result !== 'string') throw new CopyFailure('transform');
      const size = Math.max(result.length, htmlOut?.length ?? 0);
      if (!size && !this.allowEmpty) throw new CopyFailure('empty');
      if (size > this.charLimit) throw new CopyFailure('too-large');
      return { text: result, html: htmlOut };
    };
    if (!this.transform) return done(text);
    let out: Later<string>;
    try {
      out = this.transform(text);
    } catch (error) {
      throw new CopyFailure('transform', error);
    }
    if (!isThenable(out)) return done(out);
    return Promise.resolve(out).then(done, (error: unknown) => {
      throw error instanceof CopyFailure
        ? error
        : new CopyFailure('transform', error);
    });
  }

  private read(): { raw: Later<string>; source: WarCopySource } {
    const rich = this.format === 'html';
    const tabular = this.format === 'tsv' || this.format === 'csv';
    if (this.copySelection)
      return { raw: this.readSelection(), source: 'selection' };
    if (this.getValue)
      return { raw: this.readFunction(this.getValue), source: 'function' };
    if (this.currentUrl || this.url)
      return { raw: this.readUrl(), source: 'url' };
    if (this.values) return { raw: this.readValues(), source: 'values' };
    if (this.for) {
      const element = this.resolve(this.for);
      return { raw: this.readElement(element, rich, tabular), source: 'for' };
    }
    if (tabular && this.rows)
      return { raw: this.serialize(this.rows), source: 'rows' };
    if (rich && this.html) return { raw: this.html, source: 'html' };
    if (
      this.currency ||
      this.unit ||
      this.numberFormat ||
      (this.numericValue !== undefined && !this.value) ||
      (this.date && !this.value)
    ) {
      return { raw: this.formattedValue, source: 'value' };
    }
    return { raw: this.value, source: 'value' };
  }

  private serialize(rows: readonly unknown[][]): string {
    return serializeRows(
      rows,
      this.delimiter || (this.format === 'csv' ? ',' : '\t'),
      this.format === 'tsv',
      !this.noFormulaGuard,
    );
  }

  private resolve(source: Target): Element {
    let element: Element | null | undefined;
    if (typeof source === 'string') {
      const root = this.getRootNode() as Document | ShadowRoot;
      try {
        element = root.querySelector(source);
      } catch (error) {
        throw new CopyFailure('invalid', error);
      }
    } else {
      element = source;
    }
    if (!element) throw new CopyFailure('missing-target');
    return element;
  }

  private readElement(
    element: Element,
    rich: boolean,
    tabular: boolean,
  ): string {
    if (!this.allowPassword && isPasswordField(element))
      throw new CopyFailure('blocked');
    if (tabular && !/^(attribute|property):/.test(this.from))
      return this.serialize(tableRows(element));
    const [kind, name = ''] = (
      rich && this.from === 'auto' ? 'html' : this.from
    ).split(/:(.*)/s);
    let result: unknown;
    if (kind === 'html') {
      let source = element;
      if (!this.allowPassword && passwordFields(element).length) {
        source = element.cloneNode(true) as Element;
        passwordFields(source).forEach((node) => node.remove());
      }
      result = source.innerHTML;
    } else if (kind === 'text') result = element.textContent;
    else if (kind === 'value') result = (element as HTMLInputElement).value;
    else if (kind === 'attribute') result = element.getAttribute(name);
    else if (kind === 'property')
      result = (element as unknown as Record<string, unknown>)[name];
    else
      result =
        'value' in element && typeof element.value === 'string'
          ? element.value
          : element.textContent;
    return toText(result);
  }

  private readFunction(
    getValue: (context: WarCopyContext) => Later<string>,
  ): Promise<string> {
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let task: Promise<string>;
    try {
      task = Promise.resolve(getValue({ signal: controller.signal }));
    } catch (error) {
      task = Promise.reject(
        error instanceof Error ? error : new Error(String(error)),
      );
    }
    const guarded =
      this.timeout > 0
        ? Promise.race([
            task,
            new Promise<never>((_, reject) => {
              timer = setTimeout(() => {
                controller.abort();
                reject(new CopyFailure('timeout'));
              }, this.timeout);
            }),
          ])
        : task;
    return guarded
      .then((value) => {
        if (typeof value !== 'string') throw new CopyFailure('invalid');
        return value;
      })
      .catch((error: unknown) => {
        throw error instanceof CopyFailure
          ? error
          : new CopyFailure('source', error);
      })
      .finally(() => clearTimeout(timer));
  }

  private readValues(): string {
    let items = [...(this.values ?? [])]
      .filter((item) => item !== null && item !== undefined)
      .map(toText);
    if (this.unique) items = [...new Set(items)];
    if (this.sortValues) {
      items = sortCopyItemsByLocale(
        items,
        (item) => item,
        this.effectiveLocale,
        this.collator,
      );
    }
    if (this.maxPoints > 0 && (this.sampling !== 'none' || this.windowing)) {
      const reduced = summarizeLargeData(items, {
        maxPoints: this.maxPoints,
        sampling: this.sampling,
        windowing: this.windowing,
        windowStart: this.windowStart,
      });
      items = reduced.items;
      this.lastDataSummary = reduced.summary;
      this.summaryNotice = reduced.summary.summaryText;
    }
    return items.join(this.separator);
  }

  private readUrl(): string {
    const doc = this.ownerDocument;
    try {
      const link = new URL(
        this.currentUrl ? doc.location.href : this.url,
        doc.baseURI,
      );
      if (link.protocol !== 'http:' && link.protocol !== 'https:')
        throw new CopyFailure('invalid');
      link.username = '';
      link.password = '';
      for (const name of this.removeParams.split(',')) {
        if (name.trim()) link.searchParams.delete(name.trim());
      }
      for (const [name, value] of Object.entries(this.params ?? {}))
        link.searchParams.set(name, toText(value));
      if (!this.keepHash) link.hash = '';
      return link.href;
    } catch (error) {
      throw error instanceof CopyFailure
        ? error
        : new CopyFailure('invalid', error);
    }
  }

  /** Selection inside `for` (or anywhere). Iframes use their own window. */
  private readSelection(): string {
    const container = this.for ? this.resolve(this.for) : undefined;
    let selection: Selection | null;
    try {
      const frame =
        container instanceof HTMLIFrameElement ? container.contentWindow : null;
      const root = container?.getRootNode() ?? this.getRootNode();
      selection =
        frame?.getSelection() ??
        (root as { getSelection?: () => Selection | null }).getSelection?.() ??
        this.ownerDocument.getSelection();
    } catch (error) {
      throw new CopyFailure('denied', error); // cross-origin iframe
    }
    const anchor = selection?.anchorNode;
    const inside =
      !container ||
      container instanceof HTMLIFrameElement ||
      (!!anchor && container.contains(anchor));
    return selection && !selection.isCollapsed && inside
      ? selection.toString()
      : '';
  }

  /** Remove a literal line prefix (shell prompts) and optionally trim. */
  private cleanCode(text: string): string {
    if (!this.strip && !this.trim) return text;
    let lines = text.split(/\r?\n/);
    const prefix = this.strip;
    if (prefix)
      lines = lines.map((line) =>
        line.startsWith(prefix) ? line.slice(prefix.length) : line,
      );
    if (!this.trim) return lines.join('\n');
    return lines
      .map((line) => line.trimEnd())
      .join('\n')
      .replace(/^\n+|\n+$/g, '');
  }

  private imageBlob(element: Element): Promise<Blob> {
    let canvas: HTMLCanvasElement;
    if (element instanceof HTMLCanvasElement) canvas = element;
    else if (element instanceof HTMLImageElement) {
      canvas = this.ownerDocument.createElement('canvas');
      canvas.width = element.naturalWidth;
      canvas.height = element.naturalHeight;
      canvas.getContext('2d')?.drawImage(element, 0, 0); // tainted images fail in toBlob
    } else return Promise.reject(new CopyFailure('invalid'));
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new CopyFailure('source'))),
          'image/png',
        );
      } catch (error) {
        reject(new CopyFailure('denied', error));
      }
    });
  }

  // ---- writing --------------------------------------------------------

  /** The clipboard is called before the first `await` so the user gesture survives. */
  private async write(
    plan: Plan,
  ): Promise<Pick<WarCopySuccessDetail, 'method' | 'degraded'>> {
    const win = this.ownerDocument?.defaultView;
    const secure = this.clipboard ? true : detectSecureContext(win);
    const clipboard =
      this.clipboard ?? (secure ? win?.navigator?.clipboard : undefined);
    const fallbackDisabled = this.noFallback || this.fallback === 'none';
    const rich = plan.html !== undefined || plan.image !== undefined;
    let degraded = rich;
    let denied = false;

    // Explicit selection fallback mode (COPY-A04-F02)
    if (this.fallback === 'selection') {
      await plan.settled;
      const text = await plan.text;
      if (text && this.legacyCopy(text)) return { method: 'legacy', degraded };
      throw new CopyFailure('unsupported');
    }

    const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem })
      .ClipboardItem;
    const blob = (data: Later<string>) =>
      typeof data === 'string'
        ? new Blob([data], { type: 'text/plain' })
        : data.then((text) => new Blob([text], { type: 'text/plain' }));
    const htmlBlob = (data: Later<string>) =>
      typeof data === 'string'
        ? new Blob([data], { type: 'text/html' })
        : data.then((text) => new Blob([text], { type: 'text/html' }));

    try {
      if (!clipboard) throw new CopyFailure('unsupported');
      if (clipboard.write && Item && (rich || typeof plan.text !== 'string')) {
        const items: Record<string, Later<string | Blob>> = plan.image
          ? { 'image/png': plan.image }
          : plan.html !== undefined
            ? {
                'text/html': htmlBlob(plan.html),
                'text/plain': blob(plan.text),
              }
            : { 'text/plain': blob(plan.text) };
        await clipboard.write([new Item(items)]);
        return { method: 'clipboard', degraded: false };
      }
      if (typeof plan.text === 'string') {
        if (rich && !plan.text) throw new CopyFailure('unsupported');
        await clipboard.writeText(plan.text);
        return { method: 'clipboard', degraded };
      }
      await plan.settled; // no rich/async clipboard: wait, then plain text
      await clipboard.writeText(await plan.text);
      return { method: 'clipboard', degraded };
    } catch (error) {
      await plan.settled; // a failing source reports its own reason
      const errName = (error as { name?: string } | null)?.name;
      denied = errName === 'NotAllowedError' || errName === 'SecurityError';
      if (fallbackDisabled)
        throw new CopyFailure(denied ? 'denied' : 'unsupported', error);
      degraded = rich;
    }
    const text = await plan.text;
    if (text && this.legacyCopy(text)) return { method: 'legacy', degraded };
    throw new CopyFailure(denied ? 'denied' : 'unsupported');
  }

  /**
   * Selection-based fallback: plain text only, via an off-screen textarea.
   * Restores focus (without scrolling) and existing selection ranges safely.
   */
  private legacyCopy(text: string): boolean {
    const doc = this.ownerDocument;
    if (!doc || typeof doc.execCommand !== 'function' || !doc.body)
      return false;
    const selection = doc.getSelection();
    const ranges = selection
      ? Array.from({ length: selection.rangeCount }, (_, i) =>
          selection.getRangeAt(i),
        )
      : [];
    const active = (this.shadowRoot?.activeElement ??
      doc.activeElement) as HTMLElement | null;
    const field = doc.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('tabindex', '-1');
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText =
      'position:fixed;inset-block-start:0;inset-inline-start:-9999px;opacity:0;pointer-events:none;font-size:16px';
    doc.body.append(field);
    try {
      field.focus?.({ preventScroll: true });
      field.select();
      field.setSelectionRange?.(0, text.length);
      return doc.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      try {
        active?.focus?.({ preventScroll: true });
      } catch {
        // ignore if previous activeElement is no longer focusable
      }
      if (selection) {
        try {
          selection.removeAllRanges();
          for (const range of ranges) selection.addRange(range);
        } catch {
          // ignore detached selection ranges
        }
      }
    }
  }

  // ---- rendering ------------------------------------------------------

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.emitInteraction({
        action: 'disabled-attempt',
        result: 'blocked',
        reason: this.isEmpty ? 'empty' : 'disabled',
        trigger: 'click',
      });
      return;
    }
    this.userInitiated = true; // a click or key press: the prompt may take focus
    this.nextTrigger = 'click';
    void this.copy();
  };

  private readonly handleItemClick = (
    entry: NormalizedCopyItem,
    event: MouseEvent,
  ): void => {
    if (this.blocked || entry.item.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.emitInteraction({
        action: 'disabled-attempt',
        result: 'blocked',
        reason: 'disabled',
        itemId: entry.item.id ?? entry.key,
        trigger: 'click',
      });
      return;
    }
    this.userInitiated = true;
    this.nextTrigger = 'click';
    void this.startCopy({
      item: entry.item,
      key: entry.key,
      index: entry.index,
    });
  };

  private readonly refreshSlot = (): void => this.requestUpdate();

  private hasSlotContent(name: string): boolean {
    return [...this.children].some(
      (child) => child.getAttribute('slot') === name,
    );
  }

  override updated(changed: PropertyValues): void {
    if (changed.has('overlay') || changed.has('revealOnHover'))
      this.syncReveal();
    if (changed.has('adornment') || changed.has('for')) this.syncAdornment();
    if (changed.has('shortcut')) this.syncShortcut();
    if (changed.has('theme') || changed.has('density'))
      this.syncThemeAndDensity();
    if (
      changed.has('brand') ||
      changed.has('palette') ||
      changed.has('customPalette') ||
      changed.has('fontScale') ||
      changed.has('tokens') ||
      changed.has('nonce')
    ) {
      this.syncCustomSheet();
    }
    if (
      changed.has('resizeMode') ||
      changed.has('lazyParts') ||
      changed.has('sharedObservers')
    )
      this.syncObservers();
    this.syncStates();
    this.toggleAttribute(
      'data-revealed',
      this.parentActive ||
        this.state !== 'idle' ||
        !!this.manualText ||
        this.confirmOpen,
    );
    this.toggleAttribute(
      'data-compact',
      this.compactLayout || this.resizeMode === 'compact',
    );
    if (this.animateUpdates) this.removeAttribute('data-animate');
    else this.setAttribute('data-animate', 'off');
    const pop = this.renderRoot.querySelector<HTMLElement>('.pop');
    if (!pop) {
      if (this.flipped) this.flipped = false;
    } else if (!this.flipped) {
      this.perfTracker.recordLayoutRead();
      const rect = pop.getBoundingClientRect();
      const side = flipPlacement(
        this.tooltipPlacement,
        rect,
        { width: window.innerWidth, height: window.innerHeight },
        this.resolvedDirection === 'rtl',
      );
      if (side !== this.tooltipPlacement) this.flipped = true;
    }
    if (changed.has('manualText') && this.manualText) {
      const field =
        this.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
      if (this.promptFocus) field?.focus();
      field?.select();
      this.hadManualFocus =
        this.shadowRoot?.activeElement === field || this.promptFocus;
    } else if (
      changed.has('manualText') &&
      !this.manualText &&
      this.hadManualFocus
    ) {
      this.hadManualFocus = false;
      if (!this.disabled) {
        this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
      }
    }
    if ((this.constructor as typeof WarCopyButton).development) {
      const hasLabel = Boolean(
        this.label.trim() ||
        this.visibleSlottedText() ||
        this.getAttribute('aria-label')?.trim() ||
        this.getAttribute('aria-labelledby')?.trim(),
      );
      if (!hasLabel && !this.warnedMissingLabel) {
        this.warnedMissingLabel = true;
        console.warn(
          'war-copy-button: a copy button without visible text needs a label.',
        );
      } else if (hasLabel) {
        this.warnedMissingLabel = false;
      }
    }
    const hadBaseline = this.a11yBaseline !== undefined;
    this.a11yBaseline ??= this.takeSnapshot();
    if (
      hadBaseline &&
      this.announceLevel === 'verbose' &&
      (changed.has('value') || changed.has('label') || changed.has('disabled'))
    ) {
      this.announce(this.describe(), 'state');
    }
    if (changed.has('confirmOpen') && this.confirmOpen) {
      // Focus cancel by default so accidental double-Enter never copies sensitive data
      const cancelBtn = this.renderRoot.querySelector<HTMLButtonElement>(
        '[part=confirm-cancel]',
      );
      cancelBtn?.focus();
    }
    if (this.pendingFocus && this.isConnected) {
      const opts = this.pendingFocus;
      this.pendingFocus = undefined;
      this.focus(opts);
    }
    this.perfTracker.endRender(this.activeClock.now(), this.renderBudget);
  }

  private readonly handleManualKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this.expireFeedback();
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
  };

  private readonly handleManualBlur = (): void => this.expireFeedback();

  /** The user copied from the prompt: that counts as a successful copy. */
  private readonly handleManualCopy = (): void => {
    const manual = this.manualDetail;
    if (!manual) return;
    const field =
      this.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
    const hadFocus = this.shadowRoot?.activeElement === field;
    this.clearFeedback();
    this.manualDetail = undefined;
    this.safeEmit('copy-success', manual.detail);
    this.succeed(manual.detail, manual.source, manual.realText);
    if (hadFocus)
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
      );
  };

  private get reasonText(): string {
    if (this.isEmpty) return this.disabledReason.trim() || this.t('copyEmpty');
    return this.disabled || this.softDisabled ? this.disabledReason.trim() : '';
  }

  private get side(): WarCopyTooltipPlacement {
    return this.flipped
      ? oppositePlacement(this.tooltipPlacement)
      : this.tooltipPlacement;
  }

  private testId(part: string): string | undefined {
    return this.testHooks ? `copy-button-${part}` : undefined;
  }

  private get stateMessage(): string {
    const ds = this.dataState;
    if (ds === 'invalid') {
      return this.invalidContent.trim() || 'Invalid value — fix before copying';
    }
    if (ds === 'empty' && this.emptyMessage.trim()) {
      return this.emptyMessage.trim();
    }
    if (ds === 'partial') {
      return 'Partial data loaded';
    }
    return '';
  }

  private renderPop(name: string, hasTooltipSlot = false) {
    if (this.lazyParts && !this.partsVisible && !this.confirmOpen)
      return nothing;
    const dir = this.resolvedDirection;
    const bidiDir = this.bidi === 'none' ? undefined : 'auto';
    if (this.confirmOpen) {
      return html`<div class="pop ${this.side}" dir=${dir}>
        <div
          part="confirm"
          role="alertdialog"
          aria-labelledby="confirm-msg"
          @keydown=${this.handleConfirmKey}
        >
          <span id="confirm-msg" part="confirm-message"
            >${this.confirmPromptText}</span
          >
          <div part="confirm-actions">
            <button
              type="button"
              part="confirm-cancel"
              @click=${this.cancelConfirm}
            >
              ${this.i18n.message('confirmNo')}
            </button>
            <button
              type="button"
              part="confirm-accept"
              @click=${this.acceptConfirm}
            >
              ${this.i18n.message('confirmYes')}
            </button>
          </div>
        </div>
      </div>`;
    }
    if (this.state === 'idle' && this.tooltip.trim()) {
      return html`<div
        class="pop interactive ${this.side}"
        dir=${dir}
        @pointerenter=${this.handlePopPointerEnter}
        @pointerleave=${this.handlePopPointerLeave}
      >
        <span
          part="tooltip"
          id="tip"
          data-testid=${ifDefined(this.testId('tooltip'))}
          role="tooltip"
          ?hidden=${!this.tooltipOpen}
          >${this.tooltip.trim()}</span
        >
      </div>`;
    }
    if (
      this.state === 'idle' &&
      this.nameTip &&
      (this.iconOnly || hasTooltipSlot)
    )
      return html`<div class="pop ${this.side}" dir=${dir}>
        <span
          part="tooltip"
          id="tip"
          data-testid=${ifDefined(this.testId('tooltip'))}
          role=${hasTooltipSlot ? 'tooltip' : nothing}
          aria-hidden=${hasTooltipSlot ? nothing : 'true'}
          ><slot name="tooltip" @slotchange=${this.refreshSlot}
            >${name}</slot
          ></span
        >
      </div>`;
    if (this.state === 'idle' || !this.tip)
      return html`<span hidden
        ><slot name="tooltip" @slotchange=${this.refreshSlot}></slot
      ></span>`;
    return html`<div class="pop ${this.side}" dir=${dir}>
      <span
        part="tooltip"
        id="tip"
        data-testid=${ifDefined(this.testId('tooltip'))}
        aria-hidden="true"
        ><slot name="tooltip" @slotchange=${this.refreshSlot}
          >${this.tip}${
            this.previewShown
              ? html`<span
                  part="preview"
                  dir=${ifDefined(bidiDir)}
                  data-bidi=${this.bidi}
                  >${this.previewShown}</span
                >`
              : nothing
          }</slot
        ></span
      >
      ${
        this.manualText
          ? html`<textarea
              part="manual"
              readonly
              rows="2"
              aria-label=${this.t('copyManual')}
              aria-describedby="tip"
              @copy=${this.handleManualCopy}
              .value=${this.manualText}
              @keydown=${this.handleManualKey}
              @blur=${this.handleManualBlur}
            ></textarea>`
          : nothing
      }
    </div>`;
  }

  private renderCountdown() {
    if (this.clearRemaining <= 0) return nothing;
    return html`<span part="countdown" aria-live="off"
      >${this.i18n.message('copyClearingIn', {
        seconds: this.clearRemaining,
      })}</span
    >`;
  }

  private renderItemList() {
    const entries = normalizeCopyItems(this.items ?? []);
    if (entries.length === 0) {
      return html`<div part="list-empty" role="status">
          ${this.disabledReason.trim() || this.i18n.message('copyListEmpty')}
        </div>
        <span class="visually-hidden" role="status" aria-live="polite"
          >${this.announcement}</span
        >`;
    }
    return html`<ul part="list" role="list">
        ${repeat(
          entries,
          (entry) => entry.key,
          (entry) => {
            const { item, key } = entry;
            const rowState = this.itemStates[key] ?? 'idle';
            const rowMask = this.activeMask(item);
            const displayVal = rowMask
              ? maskValue(toText(item.value), rowMask)
              : item.sensitive || this.sensitive
                ? maskValue(toText(item.value), true)
                : toText(item.value);
            const rowDisabled = this.blocked || Boolean(item.disabled);
            const btnAriaLabel =
              item.copyLabel?.trim() ||
              this.i18n.message('copyItemLabel', { label: item.label });
            return html`<li part="item" data-state=${rowState}>
              <span part="item-label">${item.label}</span>
              <code part="item-value">${displayVal}</code>
              <button
                type="button"
                part="item-button"
                ?disabled=${this.disabled || Boolean(item.disabled)}
                aria-disabled=${String(rowDisabled)}
                aria-label=${btnAriaLabel}
                @click=${(e: MouseEvent) => this.handleItemClick(entry, e)}
              >
                ${
                  rowState === 'success'
                    ? html`<span part="icon" aria-hidden="true"
                        ><svg viewBox="0 0 24 24">
                          <path d="M5 12.5l4.5 4.5L19 7.5" /></svg
                      ></span>`
                    : rowState === 'error'
                      ? html`<span part="error-icon" aria-hidden="true"
                          ><svg viewBox="0 0 24 24">
                            <path d="M6 6l12 12M18 6L6 18" /></svg
                        ></span>`
                      : html`<span part="copy-icon" aria-hidden="true"
                          ><svg viewBox="0 0 24 24">
                            <rect x="9" y="9" width="11" height="11" rx="2" />
                            <path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg
                        ></span>`
                }
                ${
                  item.hint?.trim()
                    ? html`<span part="hint" aria-hidden="true"
                        >${item.hint.trim()}</span
                      >`
                    : nothing
                }
              </button>
            </li>`;
          },
        )}
      </ul>
      ${this.renderCountdown()}
      ${this.confirmOpen ? this.renderPop('') : nothing}
      <span class="visually-hidden" role="status" aria-live="polite"
        >${this.announcement}</span
      >`;
  }

  private readonly toggleDiagnostics = (): void => {
    this.diagnosticsOpen = !this.diagnosticsOpen;
  };

  override render() {
    if (this.items !== undefined) {
      return this.renderItemList();
    }
    const defaultText = this.t('copy');
    const dir = this.resolvedDirection;
    const bidiDir = this.bidi === 'none' ? undefined : 'auto';
    const customLineHeight = safeLineHeight(this.lineHeight);
    const hasHeader = this.hasSlotContent('header');
    const hasTooltipSlot = this.hasSlotContent('tooltip');
    const hasEmptySlot = this.hasSlotContent('empty');
    const rawLabel = this.label.trim();
    const fullLabel = rawLabel
      ? this.pseudoLocale
        ? toCopyPseudoLocale(rawLabel)
        : rawLabel
      : defaultText;
    const shortenedLabel =
      this.truncateMiddle && this.truncateMiddle > 0
        ? truncateBidiMiddle(
            fullLabel,
            this.truncateMiddle,
            this.effectiveLocale,
          )
        : this.abbreviate && this.abbreviate > 0
          ? abbreviateCopyLabel(
              fullLabel,
              this.abbreviate,
              this.effectiveLocale,
            )
          : fullLabel;
    const wasShortened = shortenedLabel !== fullLabel;
    const { ariaLabel: computedAriaLabel, accessibleName } =
      this.resolveComputedLabel(defaultText);
    const name = wasShortened
      ? fullLabel
      : this.pseudoLocale && computedAriaLabel
        ? toCopyPseudoLocale(computedAriaLabel)
        : computedAriaLabel;
    const hasCustomTooltip =
      this.state === 'idle' && Boolean(this.tooltip.trim());
    const extDesc = resolveIdListText(
      this.getRootNode(),
      this.ownerDocument,
      this.getAttribute('aria-describedby'),
    );
    const showDesc = this.textAlternative !== 'none';
    const descriptionText = showDesc ? this.describe() : '';
    const stateMsg = this.stateMessage;
    const formattedCount = this.fixedLocale
      ? formatDeterministicCount(this.count, this.fixedLocale)
      : this.formatCountDisplay(this.count);
    const reasonId = this.isEmpty && hasEmptySlot ? 'empty' : 'reason';
    const describedBy =
      [
        this.reasonText || (this.isEmpty && hasEmptySlot) ? reasonId : '',
        this.hint.trim() ? 'hint' : '',
        hasCustomTooltip || (hasTooltipSlot && this.nameTip) ? 'tip' : '',
        showDesc ? 'description' : '',
        extDesc ? 'external-description' : '',
        stateMsg ? 'state-message' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const { position, size } = resolveItemPosition(
      this.getAttribute('aria-posinset'),
      this.getAttribute('aria-setsize'),
      this.itemPosition,
      this.itemCount,
    );
    const role =
      this.itemRole ?? (this.getAttribute('role')?.trim() || undefined);
    const level = this.getAttribute('aria-level')?.trim() || undefined;
    return html`<span part="header" ?hidden=${!hasHeader}
        ><slot name="header" @slotchange=${this.refreshSlot}></slot></span
      ><button
        part="base"
        data-testid=${ifDefined(this.testId('base'))}
        type="button"
        dir=${dir}
        style=${ifDefined(
          customLineHeight ? `line-height:${customLineHeight}` : undefined,
        )}
        role=${ifDefined(role)}
        ?disabled=${this.disabled}
        aria-busy=${this.loading || this.working ? 'true' : 'false'}
        aria-pressed=${this.selected ? 'true' : nothing}
        aria-invalid=${this.dataState === 'invalid' ? 'true' : 'false'}
        aria-describedby=${ifDefined(describedBy)}
        aria-disabled=${String(this.blocked)}
        aria-keyshortcuts=${ifDefined(this.shortcutAriaLabel)}
        aria-label=${ifDefined(name)}
        aria-posinset=${ifDefined(position ?? undefined)}
        aria-setsize=${ifDefined(size ?? undefined)}
        aria-level=${ifDefined(level)}
        @click=${this.handleClick}
        @pointerenter=${this.handleBasePointerEnter}
        @pointerleave=${this.handleBasePointerLeave}
        @focus=${this.handleBaseFocus}
        @blur=${this.handleBaseBlur}
        @keydown=${this.handleBaseKey}
      >
        ${
          this.loading || this.working
            ? html`<span part="spinner" aria-hidden="true"></span>`
            : nothing
        }
        <span part="start"
          >${
            this.state === 'success'
              ? keyed(
                  this.drawn,
                  html`<span
                    part="icon"
                    data-testid=${ifDefined(this.testId('icon'))}
                    aria-hidden="true"
                    ><slot name="success"
                      ><svg viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" /></svg></slot
                  ></span>`,
                )
              : this.state === 'error'
                ? html`<span
                    part="error-icon"
                    data-testid=${ifDefined(this.testId('error-icon'))}
                    aria-hidden="true"
                    ><slot name="error"
                      ><svg viewBox="0 0 24 24">
                        <path d="M6 6l12 12M18 6L6 18" /></svg></slot
                  ></span>`
                : html`<slot name="start"
                    >${
                      this.noIcon
                        ? nothing
                        : html`<span
                            part="copy-icon"
                            data-testid=${ifDefined(this.testId('copy-icon'))}
                            aria-hidden="true"
                            ><svg viewBox="0 0 24 24">
                              <rect x="9" y="9" width="11" height="11" rx="2" />
                              <path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg
                          ></span>`
                    }</slot
                  >`
          }</span
        >
        <span
          part="label"
          data-testid=${ifDefined(this.testId('label'))}
          dir=${ifDefined(bidiDir)}
          data-bidi=${this.bidi}
          title=${ifDefined(wasShortened ? fullLabel : undefined)}
          ><slot @slotchange=${this.refreshSlot}
            >${this.iconOnly ? '' : shortenedLabel}</slot
          ></span
        >
        ${
          this.hint.trim()
            ? html`<span
                part="hint"
                id="hint"
                data-testid=${ifDefined(this.testId('hint'))}
                aria-hidden="true"
                >${this.hint.trim()}</span
              >`
            : nothing
        }
        ${
          this.showCount && this.count > 0
            ? html`<span
                part="count"
                data-testid=${ifDefined(this.testId('count'))}
                aria-hidden="true"
                title=${this.t('copyButtonCount', { count: this.count })}
                >${formattedCount}</span
              >`
            : nothing
        }
        <span part="end"><slot name="end"></slot></span>
      </button>
      ${this.renderCountdown()}
      ${this.renderPop(name ?? (wasShortened ? fullLabel : accessibleName), hasTooltipSlot)}
      ${
        this.reasonText
          ? html`<span
              id="reason"
              part="reason"
              ?hidden=${!this.showReason || (this.isEmpty && hasEmptySlot)}
              >${this.reasonText}</span
            >`
          : nothing
      }
      ${
        showDesc
          ? html`<span
              id="description"
              part="description"
              class=${
                this.textAlternative === 'assistive' ? 'visually-hidden' : ''
              }
              >${descriptionText}</span
            >`
          : nothing
      }
      ${
        extDesc
          ? html`<span id="external-description" class="visually-hidden"
              >${extDesc}</span
            >`
          : nothing
      }
      ${
        stateMsg
          ? html`<span id="state-message" part="state-message"
              >${stateMsg}</span
            >`
          : nothing
      }
      ${
        this.summaryNotice
          ? html`<span part="summary">${this.summaryNotice}</span>`
          : nothing
      }
      ${
        this.lazyPlaceholder
          ? html`<span part="placeholder">${this.lazyPlaceholder}</span>`
          : nothing
      }
      ${
        this.diagnosticsEnabled
          ? html`<div
              part="diagnostics"
              role="region"
              aria-label="Copy button diagnostics"
            >
              <button
                type="button"
                aria-expanded=${String(this.diagnosticsOpen)}
                @click=${this.toggleDiagnostics}
              >
                Diagnostics (${this.perf.lastRenderMs}ms /
                ${this.perf.budgetMs}ms)
              </button>
              ${
                this.diagnosticsOpen
                  ? html`<pre>
${JSON.stringify(
                        {
                          localOnly: true,
                          state: this.current,
                          dataState: this.dataState,
                          perf: this.perf,
                          events: this.eventLog.length,
                        },
                        null,
                        2,
                      )}</pre>`
                  : nothing
              }
            </div>`
          : nothing
      }
      <span id="empty" part="empty" ?hidden=${!(this.isEmpty && hasEmptySlot)}
        ><slot name="empty" @slotchange=${this.refreshSlot}></slot
      ></span>
      <span
        class="visually-hidden"
        part="status announcer"
        role="status"
        aria-live="polite"
        data-testid=${ifDefined(this.testId('status'))}
        >${this.announcement}</span
      >`;
  }
}

defineWarElement('copy-button', WarCopyButton);

declare global {
  interface HTMLElementTagNameMap {
    'war-copy-button': WarCopyButton;
  }
}
