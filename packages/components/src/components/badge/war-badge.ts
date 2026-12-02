import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarTone,
} from '../../base/variants.js';

const FORMATS = ['cap', 'compact', 'locale'] as const;
const DEFAULT_MAX = 99;
const DEFAULT_MAX_CHARS = 12;
const MAX_CHARS_LIMIT = 64;
const ANIMATION_MS = 250;
const ELLIPSIS = '\u2026';
const COMPACT_UNITS = ['', 'k', 'M', 'B', 'T'] as const;

/** Built-in icon glyphs; any other icon name renders nothing (use the `icon` slot instead). */
export const WAR_BADGE_ICONS = {
  check: '\u2713',
  warning: '!',
  error: '\u2715',
  info: 'i',
  star: '\u2605',
} as const;

export type WarBadgeFormat = (typeof FORMATS)[number];
export type WarBadgeSize = 'sm' | 'md' | 'lg';
export type WarBadgeIcon = keyof typeof WAR_BADGE_ICONS;
export type WarBadgeTrend = 'up' | 'down' | 'flat';

/** Minimal observable contract accepted by `value` (no library required). */
export interface WarBadgeSubscribable {
  subscribe(observer: {
    next(value: unknown): void;
    error?(error: unknown): void;
  }): { unsubscribe(): void } | (() => void) | void;
}

/** What `value` may hold: a plain value, a promise, an async iterable or an observable. */
export type WarBadgeValue = unknown;

/** Detail of the `war-change` event. */
export interface WarBadgeChangeDetail {
  /** Parsed count, or `undefined` when the badge shows text or nothing. */
  count: number | undefined;
  /** What is rendered. */
  display: string;
  /** Untruncated, uncapped value. */
  full: string;
}

/**
 * Parses a count. Numbers and numeric strings are truncated to integers and
 * negatives clamp to 0. Anything else (null, undefined, NaN, text) is `undefined`.
 */
export function parseCount(value: unknown): number | undefined {
  let n: number;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\s*-?\d+(?:\.\d+)?\s*$/.test(value))
    n = Number(value);
  else return undefined;
  if (Number.isNaN(n)) return undefined;
  if (n === Number.POSITIVE_INFINITY) return Number.MAX_SAFE_INTEGER;
  if (n === Number.NEGATIVE_INFINITY) return 0;
  return clamp(Math.trunc(n), 0, Number.MAX_SAFE_INTEGER);
}

/** Splits text into user-perceived characters (wide glyphs and emoji stay whole). */
function graphemes(text: string): string[] {
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: 'grapheme' },
      ) => { segment(input: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  if (Segmenter) {
    return Array.from(
      new Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
      (part) => part.segment,
    );
  }
  return Array.from(text);
}

/** Shortens text to `maxChars` characters, ending in an ellipsis. */
export function truncate(text: string, maxChars: number): string {
  const limit = clamp(
    Math.trunc(maxChars),
    1,
    MAX_CHARS_LIMIT,
    DEFAULT_MAX_CHARS,
  );
  const parts = graphemes(text);
  if (parts.length <= limit) return text;
  return parts.slice(0, limit - 1).join('') + ELLIPSIS;
}

/** Formats a count as `99+` (`cap`), `1.2k` (`compact`, truncates) or by locale. */
export function formatCount(
  n: number,
  options: { max?: number; format?: string; locale?: string } = {},
): string {
  const format = enumOr(options.format, FORMATS, 'cap');
  if (format === 'compact') {
    if (n < 1000) return String(n);
    const tier = Math.min(
      Math.floor(Math.log10(n) / 3),
      COMPACT_UNITS.length - 1,
    );
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return `${scaled}${COMPACT_UNITS[tier]}`;
  }
  if (format === 'locale') {
    try {
      return new Intl.NumberFormat(options.locale || undefined).format(n);
    } catch {
      return String(n);
    }
  }
  const max = Math.trunc(
    clamp(options.max, 1, Number.MAX_SAFE_INTEGER, DEFAULT_MAX),
  );
  return n > max ? `${max}+` : String(n);
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function isAsyncIterable(value: unknown): value is AsyncIterable<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { [Symbol.asyncIterator]?: unknown })[
      Symbol.asyncIterator
    ] === 'function'
  );
}

function isSubscribable(value: unknown): value is WarBadgeSubscribable {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { subscribe?: unknown }).subscribe === 'function'
  );
}

interface BadgeModel {
  empty: boolean;
  dot: boolean;
  display: string;
  full: string;
  count: number | undefined;
  glyph: string | undefined;
  suffix: string;
  trend: WarBadgeTrend | undefined;
  deltaText: string;
  deltaLabel: string;
}

/**
 * Small status marker: a count, a dot, a short text or an icon.
 * @tag war-badge
 * @attr {number|string} count - Numeric count; invalid, `null` and negative values are treated as nothing / 0.
 * @attr {number} max - Largest count shown before `99+` style capping; default 99, invalid values fall back to 99.
 * @attr {boolean} dot - Shows a small dot with no content.
 * @attr {boolean} pulse - Makes a dot pulse; static under reduced motion.
 * @attr {string} text - Short text such as `New`; limited by `max-chars`. Wins over `count`.
 * @attr {string} icon - Built-in icon `check | warning | error | info | star`; unknown names render nothing.
 * @attr {boolean} show-zero - Shows a zero count instead of hiding the badge.
 * @attr {WarBadgeFormat} format - `cap | compact | locale`; invalid values fall back to `cap`.
 * @attr {string} locale - BCP 47 tag used by `format="locale"`; defaults to the page language.
 * @attr {boolean} animate - Pops when the shown value changes; instant under reduced motion, rapid changes are coalesced.
 * @attr {boolean} hide-when-empty - Hides the badge (keeping its space) when there is nothing to show; default true, `"false"` turns it off.
 * @attr {number} max-chars - Longest content in characters before an ellipsis (1 to 64, default 12); the title holds the full value.
 * @attr {string} suffix - Unit appended to the count, such as `%`; supply a translated string.
 * @attr {string} delta - Change marker: a number, or `auto` for the difference from the previous count.
 * @attr {string} label - Accessible name prefix, for example `notifications`; translate it yourself.
 * @attr {string} fallback - Shown when an async `value` fails; default `–`.
 * @attr {WarTone} tone - Colour role.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`.
 * @attr {WarBadgeSize} size - `sm | md | lg`.
 * @prop {WarBadgeValue} value - Plain value, promise, async iterable or observable; shows a loading state until the first value.
 * @fires war-change - The displayed value changed. Detail: `{ count, display, full }`.
 * @fires war-error - The async `value` source failed. Detail: the error.
 * @slot icon - Custom icon; replaces the built-in glyph.
 * @csspart base - The visible badge.
 * @csspart icon - Icon wrapper.
 * @csspart content - Count or text.
 * @csspart suffix - Unit.
 * @csspart delta - Change marker.
 * @cssprop --war-badge-fill - Background colour.
 * @cssprop --war-badge-text - Text colour.
 */
export class WarBadge extends WarElement {
  static override properties = {
    count: { reflect: false },
    max: { type: Number },
    dot: { type: Boolean, reflect: true },
    pulse: { type: Boolean, reflect: true },
    text: { reflect: false },
    icon: { reflect: false },
    showZero: { type: Boolean, attribute: 'show-zero', reflect: true },
    format: { reflect: true },
    locale: { reflect: false },
    animateChanges: { type: Boolean, attribute: 'animate', reflect: true },
    hideWhenEmpty: {
      attribute: 'hide-when-empty',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
      },
    },
    maxChars: { type: Number, attribute: 'max-chars' },
    suffix: { reflect: false },
    delta: { reflect: false },
    label: { reflect: false },
    fallback: { reflect: false },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    value: { attribute: false },
    slotted: { state: true },
    resolved: { state: true },
    status: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    toneStyles('badge'),
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
        --war-badge-unit: 1.25rem;
        font-size: var(--war-font-size-sm);
      }
      :host([size='sm']) {
        --war-badge-unit: 1rem;
      }
      :host([size='lg']) {
        --war-badge-unit: 1.5rem;
      }
      :host([data-hidden]) {
        visibility: hidden;
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        box-sizing: border-box;
        min-inline-size: var(--war-badge-unit);
        block-size: var(--war-badge-unit);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid
          var(--war-badge-stroke, var(--war-color-danger));
        border-radius: var(--war-radius-full);
        background: var(--war-badge-fill, var(--war-color-danger));
        color: var(--war-badge-text, var(--war-color-on-danger));
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        unicode-bidi: isolate;
      }
      [part='base'][data-dot] {
        min-inline-size: 0;
        inline-size: calc(var(--war-badge-unit) / 2);
        block-size: calc(var(--war-badge-unit) / 2);
        padding: 0;
      }
      [part='base'][data-empty] {
        padding-inline: 0;
      }
      [part='icon'],
      [part='content'],
      [part='suffix'],
      [part='delta'] {
        unicode-bidi: isolate;
      }
      [part='content'] {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [part='delta'] {
        font-size: 0.85em;
      }
      [data-loading] [part='content'] {
        opacity: 0.6;
      }
      :host([pulse]) [part='base'][data-dot] {
        animation: war-badge-pulse 1.6s ease-out infinite;
      }
      :host([data-pop]) [part='base'] {
        animation: war-badge-pop var(--war-duration-slow, 250ms) ease-out;
      }
      @keyframes war-badge-pulse {
        0% {
          box-shadow: 0 0 0 0 var(--war-badge-stroke, var(--war-color-danger));
        }
        100% {
          box-shadow: 0 0 0 0.5rem transparent;
        }
      }
      @keyframes war-badge-pop {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.25);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([pulse]) [part='base'][data-dot],
        :host([data-pop]) [part='base'] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
      }
    `,
  ];

  declare count: unknown;
  declare max: number;
  declare dot: boolean;
  declare pulse: boolean;
  declare text: unknown;
  declare icon: string | undefined;
  declare showZero: boolean;
  declare format: string;
  declare locale: string | undefined;
  /** Property of the `animate` attribute (`Element.animate` is taken by the DOM). */
  declare animateChanges: boolean;
  declare hideWhenEmpty: boolean;
  declare maxChars: number;
  declare suffix: string | undefined;
  declare delta: unknown;
  declare label: string | undefined;
  declare fallback: string;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare size: string;
  declare value: WarBadgeValue;
  declare slotted: boolean;
  declare resolved: unknown;
  declare status: 'idle' | 'loading' | 'ready' | 'error';

  private token = 0;
  private cancelSource: (() => void) | undefined;
  private lastCount: number | undefined;
  private autoDelta: number | undefined;
  private lastFull: string | undefined;
  private animationTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.max = DEFAULT_MAX;
    this.dot = false;
    this.pulse = false;
    this.showZero = false;
    this.format = 'cap';
    this.animateChanges = false;
    this.hideWhenEmpty = true;
    this.maxChars = DEFAULT_MAX_CHARS;
    this.fallback = '\u2013';
    this.size = 'md';
    this.slotted = false;
    this.status = 'idle';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'status');
    this.disposables.add(() => this.unbind());
    this.disposables.add(() => {
      if (this.animationTimer !== undefined) clearTimeout(this.animationTimer);
      this.animationTimer = undefined;
    });
    if (this.hasUpdated) this.bind();
  }

  private unbind(): void {
    this.token += 1;
    const cancel = this.cancelSource;
    this.cancelSource = undefined;
    cancel?.();
  }

  /** Subscribes to an async `value`; stale or cancelled sources are ignored. */
  private bind(): void {
    this.unbind();
    const source = this.value;
    const token = this.token;
    const live = (): boolean => token === this.token;
    const succeed = (next: unknown): void => {
      if (!live()) return;
      this.resolved = next;
      this.status = 'ready';
    };
    const fail = (error: unknown): void => {
      if (!live()) return;
      this.status = 'error';
      this.emit('error', error);
    };
    if (isThenable(source)) {
      this.status = 'loading';
      this.resolved = undefined;
      source.then(succeed, fail);
    } else if (isAsyncIterable(source)) {
      this.status = 'loading';
      this.resolved = undefined;
      const iterator = source[Symbol.asyncIterator]();
      this.cancelSource = () => {
        void Promise.resolve(iterator.return?.()).catch(() => undefined);
      };
      void (async () => {
        try {
          for (;;) {
            const step = await iterator.next();
            if (!live() || step.done) return;
            succeed(step.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
    } else if (isSubscribable(source)) {
      this.status = 'loading';
      this.resolved = undefined;
      try {
        const subscription = source.subscribe({ next: succeed, error: fail });
        if (typeof subscription === 'function')
          this.cancelSource = subscription;
        else if (subscription && typeof subscription.unsubscribe === 'function')
          this.cancelSource = () => subscription.unsubscribe();
      } catch (error) {
        fail(error);
      }
    } else {
      this.status = 'idle';
      this.resolved = undefined;
    }
  }

  private get isAsync(): boolean {
    return (
      isThenable(this.value) ||
      isAsyncIterable(this.value) ||
      isSubscribable(this.value)
    );
  }

  /** Raw value that feeds the badge: async result, plain `value` or `count`. */
  private get source(): unknown {
    if (this.isAsync)
      return this.status === 'ready' ? this.resolved : undefined;
    return this.value !== undefined ? this.value : this.count;
  }

  private get language(): string | undefined {
    return (
      this.locale ||
      this.lang ||
      this.ownerDocument.documentElement.lang ||
      undefined
    );
  }

  private get model(): BadgeModel {
    const maxChars = clamp(
      Math.trunc(Number(this.maxChars)),
      1,
      MAX_CHARS_LIMIT,
      DEFAULT_MAX_CHARS,
    );
    const options = {
      max: this.max,
      format: this.format,
      locale: this.language,
    };
    const suffix =
      typeof this.suffix === 'string' ? this.suffix.trim().slice(0, 8) : '';
    const rawText =
      typeof this.text === 'string' || typeof this.text === 'number'
        ? String(this.text).trim()
        : '';
    const count = parseCount(this.source);
    const glyph =
      typeof this.icon === 'string' &&
      Object.prototype.hasOwnProperty.call(WAR_BADGE_ICONS, this.icon)
        ? WAR_BADGE_ICONS[this.icon as WarBadgeIcon]
        : undefined;
    const showCount =
      count !== undefined && (count > 0 || this.showZero) && rawText === '';

    let display = '';
    let full = '';
    if (this.isAsync && this.status === 'loading') {
      display = full = ELLIPSIS;
    } else if (this.isAsync && this.status === 'error') {
      display = truncate(this.fallback, maxChars);
      full = this.fallback;
    } else if (rawText !== '') {
      display = truncate(rawText, maxChars);
      full = rawText;
    } else if (showCount) {
      display = truncate(formatCount(count, options), maxChars);
      full = String(count);
    }

    let trend: WarBadgeTrend | undefined;
    let deltaText = '';
    let deltaLabel = '';
    const deltaValue = this.deltaValue;
    if (deltaValue !== undefined) {
      trend = deltaValue > 0 ? 'up' : deltaValue < 0 ? 'down' : 'flat';
      const size = truncate(
        formatCount(Math.min(Math.abs(deltaValue), Number.MAX_SAFE_INTEGER), {
          ...options,
          format: this.format === 'locale' ? 'locale' : 'compact',
        }),
        maxChars,
      );
      deltaText =
        trend === 'up'
          ? `\u25B2 +${size}`
          : trend === 'down'
            ? `\u25BC \u2212${size}`
            : '\u25AC 0';
      deltaLabel =
        trend === 'flat'
          ? 'no change'
          : `${trend === 'up' ? 'up' : 'down'} ${size}`;
    }

    const hasSuffix = display !== '' && suffix !== '' && rawText === '';
    const hasIcon = glyph !== undefined || this.slotted;
    const hasContent = display !== '' || hasIcon || trend !== undefined;
    return {
      empty: !this.dot && !hasContent,
      dot: this.dot,
      display,
      full,
      count: showCount ? count : undefined,
      glyph,
      suffix: hasSuffix ? suffix : '',
      trend,
      deltaText,
      deltaLabel,
    };
  }

  private get deltaValue(): number | undefined {
    if (this.delta === 'auto') return this.autoDelta;
    if (this.delta === undefined || this.delta === null || this.delta === '')
      return undefined;
    const n = Number(this.delta);
    return Number.isFinite(n) ? Math.trunc(n) : undefined;
  }

  private get reducedMotion(): boolean {
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches === true
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) this.bind();
    const current = parseCount(this.source);
    if (current !== this.lastCount) {
      if (current !== undefined && this.lastCount !== undefined)
        this.autoDelta = current - this.lastCount;
      this.lastCount = current;
    }
    const model = this.model;
    const hidden = model.empty && this.hideWhenEmpty;
    this.toggleAttribute('data-hidden', hidden);
    const loading = this.isAsync && this.status === 'loading';
    if (loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
    const name = [
      model.dot && model.display === '' ? this.label || 'New' : this.label,
      model.display === '' ? '' : `${model.full}${model.suffix}`,
      model.deltaLabel,
    ]
      .filter((part) => part)
      .join(' ');
    if (name && !hidden) this.setAttribute('aria-label', name);
    else this.removeAttribute('aria-label');
  }

  protected override updated(): void {
    const model = this.model;
    const signature = `${model.display}|${model.deltaText}`;
    if (this.lastFull !== undefined && signature !== this.lastFull) {
      this.emit<WarBadgeChangeDetail>('change', {
        count: model.count,
        display: model.display,
        full: model.full,
      });
      this.pop();
    }
    this.lastFull = signature;
  }

  /** Plays the pop once; changes that arrive while it runs are coalesced into it. */
  private pop(): void {
    if (!this.animateChanges || this.reducedMotion) return;
    if (this.animationTimer !== undefined) return;
    this.setAttribute('data-pop', '');
    this.animationTimer = setTimeout(() => {
      this.animationTimer = undefined;
      this.removeAttribute('data-pop');
    }, ANIMATION_MS);
  }

  private readonly onSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.slotted = slot.assignedNodes({ flatten: true }).length > 0;
  };

  protected override render() {
    const model = this.model;
    const loading = this.isAsync && this.status === 'loading';
    const error = this.isAsync && this.status === 'error';
    const title =
      model.display !== '' && `${model.full}${model.suffix}` !== model.display
        ? `${model.full}${model.suffix}`
        : undefined;
    return html`<span
      part="base"
      title=${ifDefined(title)}
      ?data-dot=${model.dot}
      ?data-empty=${model.empty}
      ?data-loading=${loading}
      ?data-error=${error}
      data-trend=${ifDefined(model.trend)}
    >
      ${
        model.dot
          ? nothing
          : html`<span
                part="icon"
                aria-hidden="true"
                ?hidden=${!model.glyph && !this.slotted}
                ><slot name="icon" @slotchange=${this.onSlotChange}
                  >${model.glyph ?? nothing}</slot
                ></span
              >${
                model.display
                  ? html`<span part="content">${model.display}</span>`
                  : nothing
              }${
                model.suffix
                  ? html`<span part="suffix">${model.suffix}</span>`
                  : nothing
              }${
                model.deltaText
                  ? html`<span part="delta" aria-hidden="true"
                      >${model.deltaText}</span
                    >`
                  : nothing
              }`
      }
    </span>`;
  }
}

defineWarElement('badge', WarBadge);
