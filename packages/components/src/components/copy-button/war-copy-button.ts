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
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  TOAST_POSITIONS,
  previewText,
  showToast,
  type WarCopyToastPosition,
} from './copy-feedback.js';
import {
  TOOLTIP_PLACEMENTS,
  adaptFieldPadding,
  flipPlacement,
  oppositePlacement,
  watchParentActivity,
  type WarCopyTooltipPlacement,
} from './copy-layout.js';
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
  | 'image';

/** Why a copy did not happen. Stable, safe to switch on. */
export type WarCopyFailureReason =
  | 'empty' // nothing to copy
  | 'blocked' // e.g. a password field without `allow-password`
  | 'missing-target' // `for` / `image` did not resolve
  | 'invalid' // bad input such as an unparsable url or a non-PNG blob
  | 'too-large' // longer than `max-length` / `max-bytes`
  | 'source' // `getValue` or reading the source failed
  | 'timeout' // `getValue` took longer than `timeout`
  | 'transform' // `transform` threw
  | 'denied' // the browser refused clipboard access
  | 'unsupported' // no clipboard path available for this format
  | 'disabled' // disabled, soft-disabled or loading (copy() only)
  | 'canceled'; // a `war-copy` listener called preventDefault()

export interface WarCopyDetail {
  /** Plain text to be written. Undefined while an async source is still pending. */
  text?: string;
  /** Sanitised HTML, only for `format="html"` and sync sources. */
  html?: string;
  format: WarCopyFormat;
  source: WarCopySource;
  /** Free-form data, e.g. the code language. */
  language: string;
}

export interface WarCopySuccessDetail extends WarCopyDetail {
  text: string;
  /** `clipboard` = async Clipboard API, `legacy` = execCommand fallback. */
  method: 'clipboard' | 'legacy';
  /** True when a richer format fell back to plain text. */
  degraded: boolean;
}

export interface WarCopyErrorDetail {
  reason: WarCopyFailureReason;
  error?: unknown;
  /** True when the manual selection prompt was opened because the clipboard was blocked. */
  manual?: boolean;
}

export interface WarCopyStateDetail {
  state: WarCopyState;
}

export interface WarCopyEmptyDetail {
  /** True while `disable-when-empty` finds nothing to copy. */
  empty: boolean;
}

export type WarCopyResult =
  ({ ok: true } & WarCopySuccessDetail) | ({ ok: false } & WarCopyErrorDetail);

/** The subset of `navigator.clipboard` the component uses. Inject your own in tests. */
export interface WarClipboard {
  writeText(text: string): Promise<void>;
  write?(items: ClipboardItem[]): Promise<void>;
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
 * @slot - Label (default: localized "Copy").
 * @slot start - Leading content such as an icon.
 * @slot end - Trailing content.
 * @slot success - Icon shown during the success state (default: a check mark).
 * @slot error - Icon shown during the error state (default: a cross).
 * @fires {CustomEvent<WarCopyDetail>} war-copy - Cancelable, before anything is written.
 * @fires {CustomEvent<WarCopySuccessDetail>} war-copy-success - After a successful write.
 * @fires {CustomEvent<WarCopyErrorDetail>} war-copy-error - When copying failed or was canceled.
 * @fires {CustomEvent<WarCopyStateDetail>} war-copy-state-change - When the read-only `state` changes (also `:state(success|error)` and `data-state`).
 * @fires {CustomEvent<WarCopyEmptyDetail>} war-copy-empty-change - When `disable-when-empty` starts or stops finding nothing to copy.
 * @csspart base - Native button.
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
 * @csspart manual - Manual selection prompt (textarea).
 * @cssprop --war-copy-button-background - Custom background.
 * @cssprop --war-copy-button-foreground - Custom foreground.
 * @cssprop --war-copy-button-border - Custom border color.
 * @cssprop --war-copy-button-radius - Corner radius (overrides the shape).
 * @cssprop --war-copy-button-overlay-offset - Distance of `overlay` from the corner of the parent.
 * @cssprop --war-copy-button-adornment-offset - Distance of `adornment` from the end of the field.
 * @cssprop --war-copy-button-hint-max-size - Widest the hint grows before it is cut with an ellipsis (default 8ch).
 * @cssprop --war-copy-toast-background - Toast background (toasts live in the page, not in the shadow root).
 * @cssprop --war-copy-toast-foreground - Toast text color.
 * @cssprop --war-copy-toast-radius - Toast corner radius.
 * @cssprop --war-copy-button-animation-duration - Length of the pulse/draw animation.
 */
export class WarCopyButton extends WarElement {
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
    working: { state: true },
    announcement: { state: true },
    count: { state: true },
    tip: { state: true },
    previewShown: { state: true },
    manualText: { state: true },
    isEmpty: { state: true },
    drawn: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-copy-button-fill: var(--war-color-primary);
        --war-copy-button-text: var(--war-color-on-primary);
        --war-copy-button-stroke: var(--war-color-primary);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-control-padding-inline);
        border: var(--war-border-width) solid
          var(--war-copy-button-border, var(--war-copy-button-stroke));
        border-radius: var(--war-copy-button-radius, var(--war-radius-md));
        background: var(
          --war-copy-button-background,
          var(--war-copy-button-fill)
        );
        color: var(--war-copy-button-foreground, var(--war-copy-button-text));
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        cursor: pointer;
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
        font-size: var(--war-font-size-xs, 0.75rem);
        min-block-size: calc(var(--war-control-block-size) * 0.75);
        padding-inline: var(--war-space-xs);
      }
      :host([size='sm']) [part='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([size='xl']) [part='base'] {
        font-size: var(--war-font-size-xl, 1.25rem);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-md, 1rem)
        );
      }
      [part='label'] {
        min-inline-size: 0;
        overflow-wrap: anywhere;
        text-align: center;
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
      ${toneStyles('copy-button')}
      ${unsafeCSS(ghostRules())}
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
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
        }
        [part='base']:focus-visible {
          outline: 2px solid Highlight;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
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
        inline-size: 1em;
        block-size: 1em;
        border-radius: 50%;
        background: currentColor;
        animation: war-copy-fade 1.6s ease-in-out infinite;
      }
      [part='icon'] {
        display: inline-flex;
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
        [part='icon'],
        [part='icon'] path,
        [part='spinner'] {
          animation: none !important;
        }
      }
      [part='count'] {
        font-variant-numeric: tabular-nums;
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
      .pop:has([part='manual']) {
        pointer-events: auto;
      }
      .pop.bottom,
      .pop.top {
        inset-inline-start: 50%;
        translate: -50% 0;
      }
      :host(:dir(rtl)) .pop.bottom,
      :host(:dir(rtl)) .pop.top {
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
        border-radius: var(--war-radius-md);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='preview'] {
        display: block;
        font-family: var(--war-font-mono, monospace);
        opacity: 0.8;
      }
      [part='reason'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='reason'][hidden] {
        display: none;
      }
      [part='manual'] {
        display: block;
        box-sizing: border-box;
        inline-size: min(20rem, 80vw);
        margin-block-start: var(--war-space-xs);
        font: inherit;
        color: initial;
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  declare value: string;
  declare for: Target;
  declare from: string;
  declare allowPassword: boolean;
  declare format: WarCopyFormat;
  declare html: string;
  declare noSanitize: boolean;
  declare remoteImages: boolean;
  declare image: Target | Blob;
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
  declare private working: boolean;
  declare private count: number;
  declare private tip: string;
  declare private previewShown: string;
  declare private manualText: string;
  declare private isEmpty: boolean;
  declare private drawn: number;
  declare private announcement: string;

  /** List of values joined with `separator` (property only). */
  values: readonly unknown[] | undefined;
  /** Rows for `format="tsv" | "csv"` (property only). */
  rows: readonly unknown[][] | undefined;
  /** Extra query parameters merged into `url` (property only). */
  params: Readonly<Record<string, string>> | undefined;
  /** Async or sync content supplier, called at click time (property only). */
  getValue: ((context: WarCopyContext) => Later<string>) | undefined;
  /** Changes the plain text just before it is copied; may be async (property only). */
  transform: ((text: string) => Later<string>) | undefined;
  /** Per-instance clipboard; defaults to `navigator.clipboard`. Inject a mock in tests. */
  clipboard: WarClipboard | undefined;
  /** Messages by failure reason, overriding the translated defaults (property only). */
  errorMessages: WarCopyErrorMessages | undefined;

  private readonly i18n = new LocalizeController(this);

  private pending: Promise<WarCopyResult> | undefined;
  private controller: AbortController | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;
  private flip = false;
  private lastEmpty = false;
  private removeToast: (() => void) | undefined;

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
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('data-state'))
      this.setAttribute('data-state', this.current);
    this.syncReveal();
    if (this.hasUpdated) this.syncAdornment();
  }

  override disconnectedCallback(): void {
    clearTimeout(this.announceTimer);
    clearTimeout(this.nameTipTimer);
    this.stopWatching?.();
    this.stopAdorning?.();
    this.stopWatching = this.stopAdorning = undefined;
    this.clearFeedback();
    this.controller?.abort();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) this.size = enumOr(this.size, COPY_SIZES, 'md');
    if (changed.has('format'))
      this.format = enumOr(this.format, FORMATS, 'text');
    if (changed.has('animation'))
      this.animation = enumOr(this.animation, ANIMATIONS, 'none');
    if (changed.has('toast') && this.toast !== undefined)
      this.toast = enumOr(this.toast, TOAST_POSITIONS, undefined);
    if (changed.has('disabled') && this.disabled) this.reset();
    if (this.state !== 'idle' && SOURCE_PROPERTIES.some((k) => changed.has(k)))
      this.reset(); // the value changed: re-arm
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
  }

  private stopWatching: (() => void) | undefined;
  private stopAdorning: (() => void) | undefined;
  private nameTipTimer: ReturnType<typeof setTimeout> | undefined;

  private syncReveal(): void {
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.parentActive = false;
    if (this.overlay || this.revealOnHover)
      this.stopWatching = watchParentActivity(this, (active) => {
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
        this.stopAdorning = adaptFieldPadding(this, field);
    } catch {
      // unresolved target: copying reports it, the layout just stays as is
    }
  }

  private readonly showNameTip = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    clearTimeout(this.nameTipTimer);
    const delay =
      event.type === 'focus' ? 0 : Math.max(0, Number(this.tooltipDelay) || 0);
    if (delay === 0) this.nameTip = true;
    else this.nameTipTimer = setTimeout(() => (this.nameTip = true), delay);
  };

  private readonly hideNameTip = (): void => {
    clearTimeout(this.nameTipTimer);
    this.nameTip = false;
  };

  private readonly handleBaseKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.nameTip) this.hideNameTip();
  };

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
   * preview, manual prompt and `error`. A copy that is still running keeps
   * running and shows its own feedback when it ends. `{ count: true }` also
   * zeroes the counter.
   */
  reset(options: { count?: boolean } = {}): void {
    this.clearFeedback();
    if (options.count) this.count = 0;
    if (this.state !== 'idle') this.put('idle');
    if (this.disableWhenEmpty) this.checkEmpty();
  }

  private clearFeedback(): void {
    clearTimeout(this.feedbackTimer);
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
    { detail: WarCopySuccessDetail; source: WarCopySource } | undefined;
  private promptFocus = false;
  private userInitiated = false;
  private gesture = false;

  /** Feedback state. Read-only: set it through `copy()` and `reset()`. */
  get state(): WarCopyState {
    return this.current;
  }

  private put(state: WarCopyState): void {
    if (state === this.current) return;
    const states = this.internals?.states;
    try {
      states?.delete(this.current);
      if (state !== 'idle') states?.add(state);
    } catch {
      // CustomStateSet is not available everywhere; `data-state` is the fallback
    }
    this.current = state;
    this.setAttribute('data-state', state); // styling hook, overwritten on every change
    this.requestUpdate();
    this.emit('copy-state-change', { state });
  }

  private setState(state: WarCopyState, lifetime: boolean): void {
    this.put(state);
    this.drawn += 1; // restarts the animation on rapid repeats
    const duration = Number.isFinite(this.successDuration)
      ? Math.max(0, this.successDuration)
      : DEFAULT_SUCCESS_DURATION;
    clearTimeout(this.feedbackTimer);
    if (lifetime && duration > 0)
      this.feedbackTimer = setTimeout(() => this.reset(), duration);
  }

  /**
   * Reads the source and writes it to the clipboard. Never rejects: the
   * promise resolves with a result object. Concurrent calls share one run
   * (double clicks do not copy twice). The clipboard is invoked synchronously
   * for synchronous sources, so call this from a user gesture.
   */
  copy(): Promise<WarCopyResult> {
    if (this.pending) return this.pending;
    if (this.blocked) return Promise.resolve({ ok: false, reason: 'disabled' });
    this.gesture = this.userInitiated;
    this.userInitiated = false;
    this.working = true;
    this.announcement = '';
    this.clearFeedback();
    if (this.state !== 'idle') this.put('idle');
    this.pending = this.run().finally(() => {
      this.pending = undefined;
      this.working = false;
    });
    return this.pending;
  }

  private run(): Promise<WarCopyResult> {
    let plan: Plan;
    try {
      plan = this.plan();
      const detail: WarCopyDetail = {
        text: typeof plan.text === 'string' ? plan.text : undefined,
        html: typeof plan.html === 'string' ? plan.html : undefined,
        format: this.format,
        source: plan.source,
        language: this.language,
      };
      if (!this.emit('copy', detail, { cancelable: true }))
        throw new CopyFailure('canceled');
      const written = this.write(plan);
      return written
        .then(async (done) => {
          const final = (await plan.settled) as Finished | undefined;
          const success: WarCopySuccessDetail = {
            ...detail,
            text: final?.text ?? (await plan.text),
            html: final?.html ?? detail.html,
            ...done,
          };
          this.emit('copy-success', success);
          this.succeed(success, plan.source);
          const result: WarCopyResult = { ok: true, ...success };
          return result;
        })
        .catch((error: unknown) => this.fail(error, plan));
    } catch (error) {
      return Promise.resolve(this.fail(error));
    }
  }

  private succeed(detail: WarCopySuccessDetail, source: WarCopySource): void {
    this.count += 1;
    this.tip = this.successMessage.trim() || this.i18n.message('copied');
    this.previewShown =
      source === 'image'
        ? ''
        : previewText(
            detail.text,
            this.previewLength,
            this.previewMask || this.isSensitive(),
          );
    this.setState('success', true);
    this.notify(this.tip);
    this.say(this.successAnnouncement.trim() || this.tip);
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

  private fail(error: unknown, plan?: Plan): WarCopyResult {
    const failure =
      error instanceof CopyFailure ? error : new CopyFailure('source', error);
    const blocked =
      failure.reason === 'denied' || failure.reason === 'unsupported';
    const manual =
      blocked &&
      !this.noManualFallback &&
      typeof plan?.text === 'string' &&
      plan.text !== '' &&
      plan.source !== 'image' &&
      !this.isSensitive();
    const detail: WarCopyErrorDetail = {
      reason: failure.reason,
      error: failure.cause,
      manual,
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
            detail: {
              text: plan.text as string,
              format: this.format,
              source: plan.source,
              language: this.language,
              method: 'legacy',
              degraded: false,
            },
          }
        : undefined;
    this.promptFocus = manual && this.gesture;
    this.setState('error', !manual);
    this.emit('copy-error', detail);
    this.notify(message);
    this.say(message);
    return { ok: false, ...detail };
  }

  private errorMessage(reason: WarCopyFailureReason): string {
    const custom = this.errorMessages?.[reason];
    if (typeof custom === 'string' && custom.trim()) return custom;
    const key =
      reason === 'denied'
        ? 'copyDenied'
        : reason === 'unsupported'
          ? 'copyUnsupported'
          : reason === 'empty'
            ? 'copyEmpty'
            : 'copyFailed';
    return this.i18n.message(key);
  }

  private notify(text: string): void {
    this.removeToast?.();
    this.removeToast = this.toast
      ? showToast(this.ownerDocument, text, this.toast, this.successDuration)
      : undefined;
  }

  private say(text: string): void {
    // Alternate a trailing no-break space so an identical repeat still changes the live region.
    this.flip = !this.flip;
    this.announcement = this.flip ? text : `${text}\u00A0`;
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => (this.announcement = ''), 3000);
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
  private plan(): Plan {
    if (this.format === 'image') return this.planImage();
    const { raw, source } = this.read();
    const finished = isThenable(raw)
      ? Promise.resolve(raw).then((value) => this.finish(value))
      : this.finish(raw);
    if (isThenable(finished)) {
      const settled = Promise.resolve(finished);
      settled.catch(() => undefined); // reported through write()
      const text = settled.then((f) => f.text);
      text.catch(() => undefined);
      const rich =
        this.format === 'html' ? settled.then((f) => f.html ?? '') : undefined;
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
  private finish(raw: string): Later<Finished> {
    let text = raw;
    let htmlOut: string | undefined;
    if (this.format === 'html') {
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
    } else if (this.format === 'text') {
      text = this.cleanCode(text);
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
    const clipboard =
      this.clipboard ?? this.ownerDocument.defaultView?.navigator.clipboard;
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
    const rich = plan.html !== undefined || plan.image !== undefined;
    let degraded = rich;
    let denied = false;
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
      denied = (error as { name?: string } | null)?.name === 'NotAllowedError';
      if (this.noFallback)
        throw new CopyFailure(denied ? 'denied' : 'unsupported', error);
      degraded = rich;
    }
    const text = await plan.text;
    if (text && this.legacyCopy(text)) return { method: 'legacy', degraded };
    throw new CopyFailure(denied ? 'denied' : 'unsupported');
  }

  /** Last resort: plain text only, via an off-screen textarea. Restores focus and selection. */
  private legacyCopy(text: string): boolean {
    const doc = this.ownerDocument;
    if (typeof doc.execCommand !== 'function' || !doc.body) return false;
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
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText =
      'position:fixed;inset-block-start:0;inset-inline-start:-9999px;opacity:0';
    doc.body.append(field);
    try {
      field.select();
      return doc.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      active?.focus?.();
      if (selection) {
        selection.removeAllRanges();
        for (const range of ranges) selection.addRange(range);
      }
    }
  }

  // ---- rendering ------------------------------------------------------

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    this.userInitiated = true; // a click or key press: the prompt may take focus
    void this.copy();
  };

  private readonly refreshSlot = (): void => this.requestUpdate();

  override updated(changed: PropertyValues): void {
    if (changed.has('overlay') || changed.has('revealOnHover'))
      this.syncReveal();
    if (changed.has('adornment') || changed.has('for')) this.syncAdornment();
    this.toggleAttribute(
      'data-revealed',
      this.parentActive || this.state !== 'idle' || !!this.manualText,
    );
    const pop = this.renderRoot.querySelector<HTMLElement>('.pop');
    if (!pop) {
      if (this.flipped) this.flipped = false;
    } else if (!this.flipped) {
      const rect = pop.getBoundingClientRect();
      const side = flipPlacement(
        this.tooltipPlacement,
        rect,
        { width: window.innerWidth, height: window.innerHeight },
        getComputedStyle(this).direction === 'rtl',
      );
      if (side !== this.tooltipPlacement) this.flipped = true;
    }
    if (changed.has('manualText') && this.manualText) {
      const field =
        this.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
      if (this.promptFocus) field?.focus();
      field?.select();
    }
  }

  private readonly handleManualKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this.reset();
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
  };

  private readonly handleManualBlur = (): void => this.reset();

  /** The user copied from the prompt: that counts as a successful copy. */
  private readonly handleManualCopy = (): void => {
    const manual = this.manualDetail;
    if (!manual) return;
    const field =
      this.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
    const hadFocus = this.shadowRoot?.activeElement === field;
    this.clearFeedback();
    this.manualDetail = undefined;
    this.emit('copy-success', manual.detail);
    this.succeed(manual.detail, manual.source);
    if (hadFocus)
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
      );
  };

  private get reasonText(): string {
    if (this.isEmpty)
      return this.disabledReason.trim() || this.i18n.message('copyEmpty');
    return this.disabled || this.softDisabled ? this.disabledReason.trim() : '';
  }

  private get side(): WarCopyTooltipPlacement {
    return this.flipped
      ? oppositePlacement(this.tooltipPlacement)
      : this.tooltipPlacement;
  }

  private renderPop(name: string) {
    if (this.state === 'idle' && this.nameTip && this.iconOnly)
      return html`<div class="pop ${this.side}">
        <span part="tooltip" aria-hidden="true">${name}</span>
      </div>`;
    if (this.state === 'idle' || !this.tip) return nothing;
    return html`<div class="pop ${this.side}">
      <span part="tooltip" id="tip" aria-hidden="true"
        >${this.tip}${
          this.previewShown
            ? html`<span part="preview">${this.previewShown}</span>`
            : nothing
        }</span
      >
      ${
        this.manualText
          ? html`<textarea
              part="manual"
              readonly
              rows="2"
              aria-label=${this.i18n.message('copyManual')}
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

  override render() {
    const defaultText = this.i18n.message('copy');
    const slotted = [...this.childNodes].filter(
      (node) =>
        (node instanceof Element && !node.hasAttribute('slot')) ||
        (node.nodeType === 3 && node.textContent?.trim()),
    );
    const visibleText = slotted.length
      ? slotted.some((node) => node.textContent?.trim())
      : !this.iconOnly;
    const name =
      this.iconOnly || !visibleText
        ? this.label.trim() || defaultText
        : undefined;
    return html`<button
        part="base"
        type="button"
        ?disabled=${this.disabled}
        aria-busy=${this.loading || this.working ? 'true' : 'false'}
        aria-describedby=${ifDefined(
          [this.reasonText ? 'reason' : '', this.hint.trim() ? 'hint' : '']
            .filter(Boolean)
            .join(' ') || undefined,
        )}
        aria-disabled=${String(this.blocked)}
        aria-label=${ifDefined(name)}
        @click=${this.handleClick}
        @pointerenter=${this.showNameTip}
        @pointerleave=${this.hideNameTip}
        @focus=${this.showNameTip}
        @blur=${this.hideNameTip}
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
                  html`<span part="icon" aria-hidden="true"
                    ><slot name="success"
                      ><svg viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" /></svg></slot
                  ></span>`,
                )
              : this.state === 'error'
                ? html`<span part="error-icon" aria-hidden="true"
                    ><slot name="error"
                      ><svg viewBox="0 0 24 24">
                        <path d="M6 6l12 12M18 6L6 18" /></svg></slot
                  ></span>`
                : html`<slot name="start"
                    >${
                      this.noIcon
                        ? nothing
                        : html`<span part="copy-icon" aria-hidden="true"
                            ><svg viewBox="0 0 24 24">
                              <rect x="9" y="9" width="11" height="11" rx="2" />
                              <path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg
                          ></span>`
                    }</slot
                  >`
          }</span
        >
        <span part="label"
          ><slot @slotchange=${this.refreshSlot}
            >${this.iconOnly ? '' : this.label.trim() || defaultText}</slot
          ></span
        >
        ${
          this.hint.trim()
            ? html`<span part="hint" id="hint" aria-hidden="true"
                >${this.hint.trim()}</span
              >`
            : nothing
        }
        ${
          this.showCount && this.count > 0
            ? html`<span part="count" aria-hidden="true"
                >${this.count > 999 ? '999+' : this.count}</span
              >`
            : nothing
        }
        <span part="end"><slot name="end"></slot></span>
      </button>
      ${this.renderPop(name ?? (this.label.trim() || defaultText))}
      ${
        this.reasonText
          ? html`<span id="reason" part="reason" ?hidden=${!this.showReason}
              >${this.reasonText}</span
            >`
          : nothing
      }
      <span class="visually-hidden" role="status" aria-live="polite"
        >${this.announcement}</span
      >`;
  }
}

defineWarElement('copy-button', WarCopyButton);
