import { css, html, nothing, svg, type PropertyValues } from 'lit';
import {
  formatMessage,
  formatNumber,
  Messages,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr, WAR_SIZES } from '../../base/variants.js';
import {
  lookupTemplate,
  registerLocale,
  subscribeLocales,
  type WarRatingI18n,
} from './rating-locale.js';
import {
  booleanAttribute,
  defaultOnAttribute,
  normalizeMax,
  normalizeTooltips,
  normalizeValue,
  stepOf,
  tooltipFor,
} from './rating-value.js';

const icons = {
  star: svg`<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/>`,
  heart: svg`<path d="M12 21l-1.5-1.3C5.4 15.1 2 12 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.5-3.4 6.6-8.5 11.2z"/>`,
  circle: svg`<circle cx="12" cy="12" r="9"/>`,
  thumb: svg`<path d="M2 10h4v11H2zM8 21V10l4.3-7.2c.4-.7 1.2-.9 1.9-.6.7.3 1 1 .9 1.7L14.4 8H20c1.3 0 2.2 1.2 1.9 2.4l-1.8 8.4c-.3 1.2-1.3 2.2-2.6 2.2z"/>`,
} as const;

/** Catalog of the languages that load on demand (`es`); the rest ship in `rating-locale.ts`. */
const catalog = new Messages();

const keyboardSteps: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 2,
  PageDown: -2,
};

/**
 * A numeric rating scale (stars by default) with optional half steps. It is a
 * form-associated `role="slider"` with arrow, Page, Home and End keys.
 * @tag war-rating
 * @fires war-change - The value changed. Detail: `{ value, previousValue }`.
 * @fires war-hover-change - The hover preview changed. Detail: `{ hoverValue }`, `null` on leave.
 * @csspart base - The slider element.
 * @csspart item - One rating step.
 * @csspart label - Visible label shown with `show-label`: the tooltip or `value / max`.
 * @attr {string} locale - BCP 47 tag for strings and number formats. Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`); unsupported tags fall back to English text. `lang` and `dir` changes on the page are observed while mounted and never reset the value.
 * @attr {string} dir - `auto | ltr | rtl` (default `auto`). An explicit `ltr` or `rtl` wins over the page; `auto` follows the nearest ancestor `dir` and then the script of the locale. Arrow keys mirror in `rtl`.
 * @prop {WarRatingI18n} i18n - Partial override of the built-in strings (`ratingField`, `ratingValue`, `ratingValueLabel`, `ratingScore`, `ratingRequired`).
 * @attr {boolean} respect-reduced-motion - Honour `prefers-reduced-motion` (default: `WarUIConfig.respectReducedMotion`, then true).
 * @cssprop --war-rati-font-family - Font stack of the labels (default: the theme font plus a multi-script system stack, no web fonts).
 */
export class WarRating extends WarElement {
  /** A getter so wrapper-gen does not treat the numeric value as a string form value. */
  static get formAssociated(): boolean {
    return true;
  }

  static override properties = {
    value: { type: Number },
    defaultValue: { type: Number, attribute: 'default-value' },
    max: { type: Number },
    allowHalf: {
      attribute: 'allow-half',
      converter: booleanAttribute,
    },
    allowClear: {
      attribute: 'allow-clear',
      converter: defaultOnAttribute,
    },
    readonly: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    label: {},
    size: { reflect: true },
    icon: { reflect: true },
    tooltips: { attribute: false },
    showLabel: { type: Boolean, attribute: 'show-label' },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    getItemLabel: { attribute: false },
    locale: { reflect: false },
    i18n: { attribute: false },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    hover: { state: true },
    stamp: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: inline-flex;
        max-inline-size: 100%;
        vertical-align: middle;
        --war-rating-size: 24px;
      }
      :host([hidden]) {
        display: none;
      }
      .base {
        font-family:
          var(--war-rati-font-family, var(--war-font-family, system-ui)),
          -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans Arabic',
          'Noto Sans Hebrew', 'Noto Sans Devanagari', 'Noto Sans JP',
          'Noto Sans KR', 'Noto Sans SC', 'Noto Sans TC', 'Hiragino Sans',
          'Yu Gothic', 'Malgun Gothic', 'Microsoft YaHei', 'PingFang SC',
          'Nirmala UI', 'Segoe UI Historic', Arial, sans-serif;
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 4px);
        min-inline-size: 0;
        max-inline-size: 100%;
        border-radius: var(--war-radius-sm, 4px);
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .base:focus-visible {
        outline: 2px solid
          var(--war-color-focus, var(--war-color-primary, Highlight));
        outline-offset: 2px;
      }
      .base[data-invalid] .item {
        color: var(
          --war-rating-invalid,
          var(--war-color-danger, var(--war-color-border, GrayText))
        );
      }
      .base[data-hovering] .on {
        color: var(
          --war-rating-hover-color,
          var(
            --war-rating-active-color,
            var(--war-rating-active, var(--war-color-primary, Highlight))
          )
        );
      }
      .base[data-size='xs'] {
        --war-rating-size: 16px;
      }
      .base[data-size='sm'] {
        --war-rating-size: 20px;
      }
      .base[data-size='lg'] {
        --war-rating-size: 32px;
      }
      .base[data-size='xl'] {
        --war-rating-size: 40px;
      }
      .items {
        display: flex;
        min-inline-size: 0;
        flex: 0 1 auto;
      }
      .item {
        position: relative;
        flex: 0 1 var(--war-rating-size);
        min-inline-size: 0;
        max-inline-size: var(--war-rating-size);
        aspect-ratio: 1;
        cursor: pointer;
        color: var(
          --war-rating-inactive-color,
          var(--war-rating-inactive, var(--war-color-border, GrayText))
        );
        transition: color 120ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        .base:not([data-keep-motion]) .item {
          transition: none;
        }
      }
      .base[data-interactive='false'] .item {
        cursor: default;
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
      svg {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
        pointer-events: none;
      }
      .on {
        color: var(
          --war-rating-active-color,
          var(--war-rating-active, var(--war-color-primary, Highlight))
        );
      }
      .item[data-fill='none'] .on {
        display: none;
      }
      .item[data-fill='half'] .on {
        clip-path: inset(0 50% 0 0);
      }
      .base[data-dir='rtl'] .item[data-fill='half'] .on {
        clip-path: inset(0 0 0 50%);
      }
      .label {
        flex: 0 1 auto;
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: var(--war-rati-line-height, var(--war-rating-size));
        block-size: var(--war-rating-size);
        unicode-bidi: isolate;
      }
      .label bdi {
        unicode-bidi: isolate;
      }
      @media (forced-colors: active) {
        .item {
          color: GrayText;
        }
        .on {
          color: Highlight;
        }
      }
    `,
  ];

  declare value: number | null;
  declare defaultValue: number | null;
  declare max: number | null;
  declare allowHalf: boolean;
  declare allowClear: boolean;
  declare readonly: boolean;
  declare disabled: boolean;
  declare name: string;
  declare label: string | null;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare icon: 'star' | 'heart' | 'circle' | 'thumb';
  declare tooltips: string[] | null;
  declare showLabel: boolean;
  declare required: boolean;
  declare invalid: boolean;
  /** Custom accessible label per step; empty or throwing falls back to the default. */
  declare getItemLabel:
    ((step: number, max: number, locale: string) => string) | null;
  /** BCP 47 tag; see the `locale` attribute for the resolution order. */
  declare locale: string;
  /** Partial override of the built-in strings. */
  declare i18n: WarRatingI18n | null;
  /** `undefined` follows `WarUIConfig.respectReducedMotion`, then `true`. */
  declare respectReducedMotion: boolean | undefined;
  declare private hover: number | null;
  declare private stamp: number;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  /** Registers strings for a language for every rating (see `registerLocale`). */
  static registerLocale = registerLocale;
  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private unwatchRegistry: (() => void) | undefined;
  private loadedLocale: string | undefined;
  /** True while `value` still mirrors `defaultValue` (nobody set it). */
  private fromDefault = true;
  private derived: number | undefined;
  private flagged = false;

  constructor() {
    super();
    this.defaultValue = 0;
    this.max = 5;
    this.allowHalf = false;
    this.allowClear = true;
    this.readonly = false;
    this.disabled = false;
    this.name = '';
    this.label = '';
    this.size = 'md';
    this.icon = 'star';
    this.tooltips = [];
    this.showLabel = false;
    this.required = false;
    this.invalid = false;
    this.getItemLabel = null;
    this.locale = '';
    this.i18n = null;
    this.respectReducedMotion = undefined;
    this.hover = null;
    this.stamp = 0;
  }

  /** Locale used for strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const i18nLocale =
      typeof this.i18n?.locale === 'string' ? this.i18n.locale : '';
    return resolveLocale(this.locale, i18nLocale, [
      WarUIConfig.get().locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Direction the rating flows in: `ltr` or `rtl`. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto' && this.locale)
      return resolveDirection(this.resolvedLocale, 'auto');
    const inherited = closestAttribute(
      this,
      'dir',
      (value) => value === 'ltr' || value === 'rtl',
      false,
    );
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return resolveDirection(this.resolvedLocale, 'auto');
  }

  /** Whether `prefers-reduced-motion` is honoured (own value, config, then true). */
  get resolvedRespectReducedMotion(): boolean {
    return (
      this.respectReducedMotion ??
      WarUIConfig.get().respectReducedMotion ??
      true
    );
  }

  private readonly handleLocaleChange = (): void => {
    this.stamp += 1;
  };

  /** A string of the active locale: `i18n`, `WarUIConfig.i18n`, dictionaries, then English. */
  private message(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.resolvedLocale;
    const own = (this.i18n as Readonly<Record<string, unknown>> | null)?.[key];
    const global = WarUIConfig.get().i18n?.[key];
    const template =
      (typeof own === 'string' && own) ||
      (typeof global === 'string' && global) ||
      lookupTemplate(locale, key);
    return template
      ? formatMessage(template, locale, values)
      : catalog.format(key, locale, values);
  }

  /** Locale-formatted number for readouts; the numeric value is never changed. */
  private num(value: number): string {
    try {
      return formatNumber(value, this.resolvedLocale);
    } catch {
      return String(value);
    }
  }

  private syncCatalog(): void {
    const locale = this.resolvedLocale;
    if (locale === this.loadedLocale) return;
    this.loadedLocale = locale;
    void catalog.load(locale).then(
      () => {
        if (this.isConnected && this.loadedLocale === locale)
          this.requestUpdate();
      },
      () => {
        // The English text stays available when a language cannot load.
      },
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unwatchLocale?.();
    this.unwatchLocale = watchLocale(this, this.handleLocaleChange);
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(this.handleLocaleChange);
    this.unwatchRegistry?.();
    this.unwatchRegistry = subscribeLocales(this.handleLocaleChange);
  }

  /** The current rating, clamped into `0..max` and snapped to the step. */
  getValue(): number {
    return normalizeValue(this.value, this.scale, this.allowHalf);
  }

  /** Sets the rating (clamped and snapped) and emits `war-change` when it changed. */
  setValue(value: number | null | undefined): void {
    this.commit(value);
    this.setHover(null);
  }

  /** Clears the rating back to `0`, emitting `war-change` when it changed. */
  clear(): void {
    this.commit(0);
    this.setHover(null);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unwatchLocale?.();
    this.unwatchLocale = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.unwatchRegistry?.();
    this.unwatchRegistry = undefined;
    this.loadedLocale = undefined;
    this.hover = null;
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.base')?.focus(options);
  }

  formResetCallback(): void {
    const previousValue = this.getValue();
    this.value = null;
    const value = normalizeValue(this.defaultValue, this.scale, this.allowHalf);
    this.invalid = false;
    this.setHover(null);
    if (value !== previousValue) this.emit('change', { value, previousValue });
  }

  formDisabledCallback(disabled: boolean): void {
    this.internals?.setFormValue(disabled ? null : String(this.getValue()));
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = Number(state);
  }

  private get scale(): number {
    return normalizeMax(this.max);
  }

  private get interactive(): boolean {
    return !this.disabled && !this.readonly;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.syncCatalog();
    if (changed.has('value') && this.value !== this.derived)
      this.fromDefault = this.value == null;
    const unset = this.value == null;
    if (unset || (changed.has('defaultValue') && this.fromDefault)) {
      this.fromDefault = true;
      this.derived = normalizeValue(
        this.defaultValue,
        this.scale,
        this.allowHalf,
      );
      this.value = this.derived;
    }
    const value = this.getValue();
    if (value !== this.value) this.value = value;
    if (!this.interactive) this.setHover(null);
  }

  protected override updated(): void {
    this.internals?.setFormValue(
      this.disabled ? null : String(this.getValue()),
    );
    const missing = this.required && this.getValue() === 0;
    if (!missing && !this.flagged) return;
    this.flagged = missing;
    if (missing)
      this.internals?.setValidity(
        { valueMissing: true },
        this.message('ratingRequired'),
        this.renderRoot.querySelector<HTMLElement>('.base') ?? undefined,
      );
    else this.internals?.setValidity({});
  }

  private commit(next: unknown): void {
    const previousValue = this.getValue();
    const value = normalizeValue(next, this.scale, this.allowHalf);
    this.fromDefault = false;
    this.value = value;
    if (value > 0 && this.required) this.invalid = false;
    if (value !== previousValue) this.emit('change', { value, previousValue });
  }

  private setHover(hoverValue: number | null): void {
    if (this.hover === hoverValue) return;
    this.hover = hoverValue;
    this.emit('hover-change', { hoverValue });
  }

  private candidate(index: number, event: MouseEvent): number {
    if (!this.allowHalf) return index;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const fraction =
      rect.width > 0 ? (event.clientX - rect.left) / rect.width : 1;
    const start =
      this.resolvedDirection === 'rtl' ? fraction > 0.5 : fraction <= 0.5;
    return start ? index - 0.5 : index;
  }

  private onPointerMove(index: number, event: MouseEvent): void {
    if (this.interactive) this.setHover(this.candidate(index, event));
  }

  private onClick(index: number, event: MouseEvent): void {
    if (!this.interactive) return;
    const next = this.candidate(index, event);
    this.commit(next === this.getValue() && this.allowClear ? 0 : next);
    this.setHover(null);
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (!this.interactive || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const step = stepOf(this.allowHalf);
    const rtl = this.resolvedDirection === 'rtl';
    const current = this.getValue();
    let next: number;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.hover !== null) {
        this.commit(this.hover);
        this.setHover(null);
      }
      return;
    }
    if (event.key === 'ArrowRight') next = current + (rtl ? -step : step);
    else if (event.key === 'ArrowLeft') next = current + (rtl ? step : -step);
    else if (event.key in keyboardSteps)
      next =
        current +
        (keyboardSteps[event.key] ?? 0) *
          (event.key.startsWith('Page') ? 1 : step);
    else if (event.key === 'Home') next = this.allowClear ? 0 : step;
    else if (event.key === 'End') next = this.scale;
    else return;
    event.preventDefault();
    this.commit(next);
  }

  /** Custom label for a step; `''` when absent, empty or when the formatter throws. */
  private customLabel(step: number, max: number): string {
    if (typeof this.getItemLabel !== 'function') return '';
    try {
      const label = this.getItemLabel(step, max, this.resolvedLocale);
      return typeof label === 'string' ? label.trim() : '';
    } catch {
      return '';
    }
  }

  private valueText(value: number, max: number): string {
    const custom = value > 0 ? this.customLabel(value, max) : '';
    if (custom) return custom;
    const tooltip = tooltipFor(normalizeTooltips(this.tooltips), value);
    const values = { value: this.num(value), max: this.num(max) };
    return tooltip
      ? this.message('ratingValueLabel', { ...values, label: tooltip })
      : this.message('ratingValue', values);
  }

  protected override render() {
    const max = this.scale;
    const value = this.getValue();
    const shown = this.hover ?? value;
    const icon =
      icons[
        enumOr(this.icon, ['star', 'heart', 'circle', 'thumb'] as const, 'star')
      ];
    const tooltips = normalizeTooltips(this.tooltips);
    const hostLabel = this.getAttribute('aria-label');
    const name =
      this.label || hostLabel || this.message('ratingField');
    const glyph = (on: boolean) =>
      svg`<svg class=${on ? 'on' : 'off'} viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
    const items = Array.from({ length: max }, (_, i) => {
      const filled = Math.min(1, Math.max(0, shown - i));
      const fill = filled >= 1 ? 'full' : filled > 0 ? 'half' : 'none';
      return html`<span
        class="item"
        part="item"
        data-fill=${fill}
        data-label=${
          this.customLabel(i + 1, max) ||
          this.message('ratingValue', {
            value: this.num(i + 1),
            max: this.num(max),
          })
        }
        @pointermove=${(event: MouseEvent) => this.onPointerMove(i + 1, event)}
        @click=${(event: MouseEvent) => this.onClick(i + 1, event)}
        >${glyph(false)}${glyph(true)}</span
      >`;
    });
    const tooltip = tooltipFor(tooltips, shown);
    const direction = this.resolvedDirection;
    const caption = tooltip
      ? html`<bdi dir="auto">${tooltip}</bdi>`
      : html`<bdi dir="ltr"
          >${this.message('ratingScore', {
            value: this.num(shown),
            max: this.num(max),
          })}</bdi
        >`;
    return html`<div
      class="base"
      part="base"
      dir=${direction}
      role="slider"
      tabindex=${this.disabled ? -1 : 0}
      aria-label=${name}
      aria-valuemin="0"
      aria-valuemax=${max}
      aria-valuenow=${value}
      aria-valuetext=${this.valueText(value, max)}
      aria-readonly=${this.readonly ? 'true' : nothing}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${this.invalid ? 'true' : nothing}
      ?data-invalid=${this.invalid}
      ?data-hovering=${this.hover !== null}
      aria-disabled=${this.disabled ? 'true' : nothing}
      data-size=${enumOr(this.size, WAR_SIZES, 'md')}
      data-dir=${direction}
      ?data-keep-motion=${!this.resolvedRespectReducedMotion}
      data-interactive=${String(this.interactive)}
      ?data-disabled=${this.disabled}
      @keydown=${(event: KeyboardEvent) => this.onKeyDown(event)}
      @pointerleave=${() => this.setHover(null)}
    >
      <span class="items">${items}</span>
      ${
        this.showLabel
          ? html`<span class="label" part="label" aria-hidden="true"
              >${caption}</span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('rating', WarRating);
