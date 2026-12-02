import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';

const FORMATS = ['text', 'html', 'tsv', 'csv', 'image'] as const;
const COPY_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const DEFAULT_MAX_LENGTH = 1_000_000;
const DEFAULT_MAX_BYTES = 20 * 1024 * 1024;

export type WarCopyFormat = (typeof FORMATS)[number];
export type WarCopySize = (typeof COPY_SIZES)[number];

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
 * @attr {boolean} loading - Pending state blocks activation (also set internally while copying, as aria-busy).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {WarTone} tone - Semantic colour role.
 * @attr {WarAppearance} appearance - Fill treatment.
 * @attr {WarCopySize} size - `sm | md | lg`.
 * @slot - Label (default: localized "Copy").
 * @slot start - Leading content such as an icon.
 * @slot end - Trailing content.
 * @fires {CustomEvent<WarCopyDetail>} war-copy - Cancelable, before anything is written.
 * @fires {CustomEvent<WarCopySuccessDetail>} war-copy-success - After a successful write.
 * @fires {CustomEvent<WarCopyErrorDetail>} war-copy-error - When copying failed or was canceled.
 * @csspart base - Native button.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @cssprop --war-copy-button-background - Custom background.
 * @cssprop --war-copy-button-foreground - Custom foreground.
 * @cssprop --war-copy-button-border - Custom border color.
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
    working: { state: true },
    announcement: { state: true },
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
        border-radius: var(--war-radius-md);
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
      :host([size='sm']) [part='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      ${toneStyles('copy-button')}
      [part='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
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
  declare private working: boolean;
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

  private readonly i18n = new LocalizeController(this);
  private pending: Promise<WarCopyResult> | undefined;
  private controller: AbortController | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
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
    this.working = false;
    this.announcement = '';
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  override disconnectedCallback(): void {
    clearTimeout(this.announceTimer);
    this.controller?.abort();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) this.size = enumOr(this.size, COPY_SIZES, 'md');
    if (changed.has('format'))
      this.format = enumOr(this.format, FORMATS, 'text');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
  }

  private get blocked(): boolean {
    return this.disabled || this.softDisabled || this.loading;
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
    this.working = true;
    this.announcement = '';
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
          this.announce('copied');
          const result: WarCopyResult = { ok: true, ...success };
          return result;
        })
        .catch((error: unknown) => this.fail(error));
    } catch (error) {
      return Promise.resolve(this.fail(error));
    }
  }

  private fail(error: unknown): WarCopyResult {
    const failure =
      error instanceof CopyFailure ? error : new CopyFailure('source', error);
    const detail: WarCopyErrorDetail = {
      reason: failure.reason,
      error: failure.cause,
    };
    this.emit('copy-error', detail);
    this.announce('copyFailed');
    return { ok: false, ...detail };
  }

  private announce(key: 'copied' | 'copyFailed'): void {
    this.announcement = this.i18n.message(key);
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
      return {
        source,
        settled,
        text: settled.then((f) => f.text),
        html:
          this.format === 'html'
            ? settled.then((f) => f.html ?? '')
            : undefined,
      };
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
    void this.copy();
  };

  private readonly refreshSlot = (): void => this.requestUpdate();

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
        aria-disabled=${String(this.blocked)}
        aria-label=${ifDefined(name)}
        @click=${this.handleClick}
      >
        <span part="start"><slot name="start"></slot></span>
        <span part="label"
          ><slot @slotchange=${this.refreshSlot}
            >${this.iconOnly ? '' : this.label.trim() || defaultText}</slot
          ></span
        >
        <span part="end"><slot name="end"></slot></span>
      </button>
      <span class="visually-hidden" role="status" aria-live="polite"
        >${this.announcement}</span
      >`;
  }
}

defineWarElement('copy-button', WarCopyButton);
