import { css, html, nothing, svg, type PropertyValues } from 'lit';
import { WarUITestMode } from '../../base/dev-warn.js';
import { formatMessage, Messages } from '@warlockcode/warui-core';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  ratingProviderValues,
  subscribeRatingConfig,
} from './rating-config.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr, WAR_SIZES } from '../../base/variants.js';
import {
  lookupTemplate,
  registerLocale,
  subscribeLocales,
  type WarRatingI18n,
} from './rating-locale.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import {
  parseTheme,
  resolveScheme,
  watchTheme,
} from '../spinner/spinner-theme.js';
import {
  booleanAttribute,
  defaultOnAttribute,
  formatReadout,
  normalizeMax,
  normalizeTooltips,
  normalizeValue,
  stepOf,
  tooltipFor,
} from './rating-value.js';
import { en as ratingEnglish } from '@warlockcode/warui-core/i18n/messages/rating';
import { registerMessages } from '../../base/messages.js';

registerMessages('rating', 'en', ratingEnglish);

const icons = {
  star: svg`<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/>`,
  heart: svg`<path d="M12 21l-1.5-1.3C5.4 15.1 2 12 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.5-3.4 6.6-8.5 11.2z"/>`,
  circle: svg`<circle cx="12" cy="12" r="9"/>`,
  thumb: svg`<path d="M2 10h4v11H2zM8 21V10l4.3-7.2c.4-.7 1.2-.9 1.9-.6.7.3 1 1 .9 1.7L14.4 8H20c1.3 0 2.2 1.2 1.9 2.4l-1.8 8.4c-.3 1.2-1.3 2.2-2.6 2.2z"/>`,
} as const;

/** Detail of the `war-change` event. */
export interface WarRatingChangeDetail {
  value: number;
  previousValue: number;
}

/** Built-in icon presets for `<war-rating>`. */
export type RatingIconPreset = 'star' | 'heart' | 'circle' | 'thumb';
/** Catalog of the languages that load on demand (`es`); the rest ship in `rating-locale.ts`. */
const catalog = new Messages();
const THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export type WarRatingTheme = (typeof THEMES)[number];
export type WarRatingDensity = (typeof DENSITIES)[number];

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Density of the nearest page region (`data-war-density`), mapped onto the rating scale. */
function regionDensity(host: Element): WarRatingDensity | undefined {
  const map: Record<string, WarRatingDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'spacious',
    spacious: 'spacious',
  };
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const value = (node as Element).getAttribute('data-war-density');
    if (value !== null && map[value]) return map[value];
  }
  return undefined;
}

const keyboardSteps: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 2,
  PageDown: -2,
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Development diagnostics are never reported when `NODE_ENV` is `production`. */
function notProduction(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return env?.['NODE_ENV'] !== 'production';
}

/**
 * A numeric rating scale (stars by default) with optional half steps. It is a
 * form-associated `role="slider"` with arrow, Page, Home and End keys, plus
 * Enter / Space activation. The slider is the single tab stop of the group
 * (a roving tabindex is not needed because the steps are not focusable).
 * @tag war-rating
 * @attr {string} aria-label - Accessible name of the rating group.
 * @attr {string} aria-labelledby - Id(s) of the element(s) that name the group; wins over `aria-label`.
 * @attr {boolean} announce-change - Announces the new value politely through a live region. Defaults to `false`.
 * @attr {boolean} animated - Set `false` for instant hover and fill transitions. Defaults to `true`.
 * @attr {boolean} respect-reduced-motion - Follows `prefers-reduced-motion`. Defaults to `true`.
 * @cssprop --war-rating-focus-ring - Colour of the `:focus-visible` ring (alias `--war-rati-focus-ring`).
 * @cssprop --war-rating-label-color - Colour of the visible label.
 * @fires war-change - The value changed. Detail: `{ value, previousValue }`.
 * @fires war-hover-change - The hover preview changed. Detail: `{ hoverValue }`, `null` on leave.
 * @attr {WarRatingTheme} theme - `auto | light | dark | high-contrast`. `auto` follows `[data-theme]`, `.dark` ancestors and `prefers-color-scheme`. Never changes `value`.
 * @attr {WarRatingDensity} density - `compact | comfortable | spacious`. Without it, the nearest `data-war-density` region, then `WarUIConfig.density`, then `comfortable`.
 * @attr {boolean} unstyled - Drops the default icon colours and surface skin; state, keyboard, ARIA and events stay.
 * @attr {string} label-format - Readout template with `{value}` and `{max}` (property: also a function). Tooltips win when present.
 * @slot icon - A custom icon (for example an `<svg>`), cloned into every rating step. It is decorative.
 * @csspart base - The slider element.
 * @csspart container - Same element as `base`.
 * @csspart group - The wrapper around the items.
 * @csspart item - One rating step.
 * @csspart item-active - A step that is (partly) filled.
 * @csspart item-inactive - A step that is empty.
 * @csspart icon - Each icon layer inside a step.
 * @csspart label - Visible label shown with `show-label`: the tooltip or `value / max`.
 * @attr {string} locale - BCP 47 tag for strings and number formats. Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`); unsupported tags fall back to English text. `lang` and `dir` changes on the page are observed while mounted and never reset the value.
 * @attr {string} dir - `auto | ltr | rtl` (default `auto`). An explicit `ltr` or `rtl` wins over the page; `auto` follows the nearest ancestor `dir` and then the script of the locale. Arrow keys mirror in `rtl`.
 * @prop {WarRatingI18n} i18n - Partial override of the built-in strings (`ratingField`, `ratingValue`, `ratingValueLabel`, `ratingScore`, `ratingRequired`).
 * @attr {boolean} respect-reduced-motion - Honour `prefers-reduced-motion` (default: `WarUIConfig.respectReducedMotion`, then true).
 * @cssprop --war-rati-font-family - Font stack of the labels (default: the theme font plus a multi-script system stack, no web fonts).
 * @cssprop --war-rati-active-color - Colour of filled icons.
 * @cssprop --war-rati-inactive-color - Colour of empty icons.
 * @cssprop --war-rati-hover-color - Colour of the hover preview.
 * @cssprop --war-rati-size - Icon size (default from `size`).
 * @cssprop --war-rati-gap - Space between items (default from `density`).
 * @cssprop --war-rati-focus-ring - Focus ring colour.
 * @cssprop --war-rati-label-color - Readout colour.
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
    labelFormat: { attribute: 'label-format' },
    theme: { reflect: true },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    customIcon: { state: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    getItemLabel: { attribute: false },
    locale: { reflect: false },
    i18n: { attribute: false },
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    announceChange: {
      attribute: 'announce-change',
      converter: booleanAttribute,
    },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    animated: { converter: defaultOnAttribute },
    hover: { state: true },
    reduced: { state: true },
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
      :host([data-war-test-mode]) {
        --war-rating-transition-duration: 0ms;
        --war-rating-duration: 0ms;
      }
      .base {
        font-family:
          var(--war-rati-font-family, var(--war-font-family, system-ui)),
          -apple-system,
          'Segoe UI',
          Roboto,
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans Devanagari',
          'Noto Sans JP',
          'Noto Sans KR',
          'Noto Sans SC',
          'Noto Sans TC',
          'Hiragino Sans',
          'Yu Gothic',
          'Malgun Gothic',
          'Microsoft YaHei',
          'PingFang SC',
          'Nirmala UI',
          'Segoe UI Historic',
          Arial,
          sans-serif;
        --_active: var(
          --war-rati-active-color,
          var(
            --war-rating-active-color,
            var(--war-rating-active, var(--war-color-primary, Highlight))
          )
        );
        --_inactive: var(
          --war-rati-inactive-color,
          var(
            --war-rating-inactive-color,
            var(--war-rating-inactive, var(--war-color-border, GrayText))
          )
        );
        --_hover: var(
          --war-rati-hover-color,
          var(--war-rating-hover-color, var(--_active))
        );
        --_item-gap: var(--war-rati-gap, 2px);
        --war-rating-size: var(--war-rati-size, 24px);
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
          var(
            --war-rati-focus-ring,
            var(
              --war-rating-focus-ring,
              var(--war-color-focus, var(--war-color-primary, Highlight))
            )
          );
        outline-offset: 2px;
      }
      .base:focus:not(:focus-visible) {
        outline: none;
      }
      .base[data-density='compact'] {
        --_item-gap: var(--war-rati-gap, 0px);
        gap: var(--war-space-2xs, 2px);
      }
      .base[data-density='spacious'] {
        --_item-gap: var(--war-rati-gap, 6px);
        gap: var(--war-space-sm, 8px);
      }
      :host([data-war-theme='high-contrast']) .base:focus-visible {
        outline-width: 4px;
      }
      :host([data-war-theme='high-contrast']) .item {
        color: var(--war-color-text, CanvasText);
      }
      :host([data-war-theme='high-contrast']) .on {
        color: var(--_active);
      }
      slot[name='icon'] {
        display: none;
      }
      .base[data-invalid] .item {
        color: var(
          --war-rating-invalid,
          var(--war-color-danger, var(--war-color-border, GrayText))
        );
      }
      .base[data-hovering] .on {
        color: var(--_hover);
      }
      .base[data-size='xs'] {
        --war-rating-size: var(--war-rati-size, 16px);
      }
      .base[data-size='sm'] {
        --war-rating-size: var(--war-rati-size, 20px);
      }
      .base[data-size='lg'] {
        --war-rating-size: var(--war-rati-size, 32px);
      }
      .base[data-size='xl'] {
        --war-rating-size: var(--war-rati-size, 40px);
      }
      .items {
        display: flex;
        gap: var(--_item-gap);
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
        color: var(--_inactive);
        transition: transform var(--war-rating-duration, 120ms) ease-out;
      }
      .base[data-hovering] .item:hover {
        transform: scale(1.1);
      }
      @media (prefers-reduced-motion: reduce) {
        .base:not([data-keep-motion]) .item {
          transition: none;
        }
      }
      .base[data-motion='reduce'] .item {
        transition-duration: 0ms;
      }
      .base[data-motion='reduce'] .item:hover {
        transform: none;
      }
      .base[data-interactive='false'] .item {
        cursor: default;
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
      svg,
      .glyph {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
        pointer-events: none;
        transition: color var(--war-rating-transition-duration, 120ms);
        shape-rendering: geometricPrecision;
      }
      .glyph {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .glyph > * {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
        object-fit: contain;
      }
      @media (prefers-reduced-motion: reduce) {
        svg {
          transition-duration: 0ms;
        }
        }
      }
      .on {
        color: var(--_active);
      }
      .base[data-unstyled] {
        border-radius: 0;
      }
      .base[data-unstyled] .item,
      .base[data-unstyled] .on,
      .base[data-unstyled][data-hovering] .on,
      .base[data-unstyled][data-invalid] .item,
      .base[data-unstyled] .label {
        color: inherit;
      }
      .base[data-unstyled][data-disabled] {
        opacity: 1;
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
        font-size: calc(var(--war-rating-size) * 0.55);
        color: var(
          --war-rati-label-color,
          var(--war-rating-label-color, var(--war-color-text, currentColor))
        );
      }
      @media (pointer: coarse) {
        .base {
          --war-rating-size: 32px;
        }
        .base[data-size='xs'] {
          --war-rating-size: 24px;
        }
        .base[data-size='sm'] {
          --war-rating-size: 28px;
        }
        .base[data-size='lg'] {
          --war-rating-size: 36px;
        }
        .base[data-size='xl'] {
          --war-rating-size: 44px;
        }
      }
      @media print {
        .base[data-disabled] {
          opacity: 1;
        }
        .off {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5;
        }
        .item {
          color: var(--war-color-text, CanvasText);
        }
        .on {
          color: var(--_active);
        }
        .label {
          color: var(--war-color-text, CanvasText);
        }
      }
      .label bdi {
        unicode-bidi: isolate;
      }
      @media (forced-colors: active) {
        .item {
          color: GrayText;
        }
        .off {
          fill: Canvas;
          stroke: GrayText;
          stroke-width: 1.5;
        }
        .on {
          color: Highlight;
          fill: Highlight;
          stroke: Highlight;
        }
        .label {
          color: CanvasText;
        }
        .base:focus-visible {
          outline-color: Highlight;
        }
        .base[data-disabled] {
          opacity: 1;
        }
        .base[data-disabled] .item,
        .base[data-disabled] .on,
        .base[data-disabled] .label,
        .base[aria-readonly='true'] .item {
          color: GrayText;
        }
        .base[data-disabled] .off,
        .base[data-disabled] .on {
          stroke: GrayText;
        }
        .base[data-disabled] .on,
        .base[aria-readonly='true'] .on {
          fill: GrayText;
        }
        .base[aria-readonly='true'] .on {
          color: CanvasText;
          fill: CanvasText;
          stroke: CanvasText;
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
  declare icon: RatingIconPreset;
  declare tooltips: string[] | null;
  declare showLabel: boolean;
  /** Readout template (`{value}` / `{max}`) or function; tooltips win when present. */
  declare labelFormat: string | ((value: number, max: number) => string) | null;
  declare theme: WarRatingTheme;
  declare density: WarRatingDensity | undefined;
  declare unstyled: boolean;
  declare private customIcon: Element | null;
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
  /** Accessible name of the group (`aria-label`). */
  declare ariaLabel: string | null;
  /** Id(s) of the element(s) naming the group (`aria-labelledby`). */
  declare ariaLabelledby: string | null;
  /** Announce value changes through a polite live region. */
  declare announceChange: boolean;
  /** `false` makes hover and fill transitions instant. */
  declare animated: boolean;
  declare private reduced: boolean;
  declare private stamp: number;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  /** Registers strings for a language for every rating (see `registerLocale`). */
  static registerLocale = registerLocale;
  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private unwatchProvider: (() => void) | undefined;
  private unwatchRegistry: (() => void) | undefined;
  private loadedLocale: string | undefined;
  private readonly live = new LiveRegionController(this, { debounce: 0 });
  private motionQuery: MediaQueryList | undefined;
  private warnedName = false;
  private readonly onMotionChange = (event: { matches: boolean }): void => {
    this.reduced = event.matches;
  };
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
    this.labelFormat = null;
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.customIcon = null;
    this.required = false;
    this.invalid = false;
    this.getItemLabel = null;
    this.locale = '';
    this.i18n = null;
    this.respectReducedMotion = undefined;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.announceChange = false;
    this.animated = true;
    this.hover = null;
    this.reduced = false;
    this.stamp = 0;
  }

  /** Locale used for strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const i18nLocale =
      typeof this.i18n?.locale === 'string' ? this.i18n.locale : '';
    return resolveLocale(this.locale, i18nLocale, [
      ratingProviderValues(this).locale ?? '',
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
      ratingProviderValues(this).respectReducedMotion ??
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
    const provided = ratingProviderValues(this).i18n[key];
    const global = WarUIConfig.get().i18n?.[key];
    const template =
      (typeof own === 'string' && own) ||
      provided ||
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
    this.unwatchConfig = WarUIConfig.subscribe(() => {
      this.handleLocaleChange();
      this.requestUpdate();
    });
    this.unwatchProvider?.();
    this.unwatchProvider = subscribeRatingConfig(() => {
      this.handleLocaleChange();
      this.syncTheme();
      this.requestUpdate();
    });
    this.unwatchRegistry?.();
    this.unwatchRegistry = subscribeLocales(this.handleLocaleChange);
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => {
      this.syncTheme();
      this.requestUpdate();
    });
    this.syncTheme();
    this.watchIcon();
    const query = this.ownerDocument.defaultView?.matchMedia?.(REDUCED_MOTION);
    if (query) {
      this.motionQuery = query;
      this.reduced = query.matches;
      query.addEventListener?.('change', this.onMotionChange);
    }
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

  private unwatchTheme: (() => void) | undefined;
  private themeApplied = false;
  private resolvedTheme = 'light';

  override disconnectedCallback(): void {
    try {
      super.disconnectedCallback();
    } finally {
      this.unwatchLocale?.();
      this.unwatchLocale = undefined;
      this.unwatchConfig?.();
      this.unwatchConfig = undefined;
      this.unwatchProvider?.();
      this.unwatchProvider = undefined;
      this.unwatchRegistry?.();
      this.unwatchRegistry = undefined;
      this.loadedLocale = undefined;
      this.unwatchTheme?.();
      this.unwatchTheme = undefined;
      this.iconObserver?.disconnect();
      this.hover = null;
      this.motionQuery?.removeEventListener?.('change', this.onMotionChange);
      this.motionQuery = undefined;
      this.syncHostAttrs();
    }
  }

  /**
   * Mirrors the state onto `data-war-*` host attributes for test tooling. Runs
   * on every state change, so the attributes never lag behind the component.
   */
  private syncHostAttrs(): void {
    const set = (name: string, value: string) => {
      if (this.getAttribute(name) !== value) this.setAttribute(name, value);
    };
    set('data-war-value', String(this.getValue()));
    set('data-war-size', enumOr(this.size, WAR_SIZES, 'md'));
    set('data-war-readonly', String(this.readonly));
    set('data-war-disabled', String(this.disabled));
    set('data-war-hovering', String(this.hover !== null));
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
  }

  /** True when hover and fill transitions run instantly (`0ms`). */
  get motionReduced(): boolean {
    return (
      !this.animated || (this.resolvedRespectReducedMotion && this.reduced)
    );
  }

  /** Resolves `theme` and maps it onto the WarUI tokens of this instance. */
  private syncTheme(): void {
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      )?.matches ?? false;
    const own = enumOr(this.theme, THEMES, 'auto');
    const requested =
      own === 'auto'
        ? enumOr(ratingProviderValues(this).theme, THEMES, 'auto')
        : own;
    const { scheme, source } =
      requested === 'high-contrast'
        ? { scheme: requested, source: 'explicit' as const }
        : resolveScheme(this, parseTheme(requested), prefersDark);
    this.resolvedTheme = scheme;
    if (source === 'explicit' || source === 'bridge') {
      if (this.getAttribute('data-war-theme') !== scheme)
        this.setAttribute('data-war-theme', scheme);
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
  }

  private get effectiveDensity(): WarRatingDensity {
    return (
      (DENSITIES as readonly unknown[]).includes(this.density)
        ? this.density
        : (regionDensity(this) ??
          ratingProviderValues(this).density ??
          enumOr(WarUIConfig.get().density, DENSITIES, 'comfortable'))
    ) as WarRatingDensity;
  }

  private iconObserver: MutationObserver | undefined;

  /** The first light-DOM child with `slot="icon"`, or `null`. */
  private refreshIcon(): void {
    const next =
      [...this.children].find(
        (child) => child.getAttribute('slot') === 'icon',
      ) ?? null;
    if (next !== this.customIcon) this.customIcon = next;
  }

  private watchIcon(): void {
    this.refreshIcon();
    if (typeof MutationObserver !== 'function') return;
    this.iconObserver ??= new MutationObserver(() => this.refreshIcon());
    this.iconObserver.observe(this, {
      childList: true,
      attributes: true,
      attributeFilter: ['slot'],
      subtree: true,
    });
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
    if (changed.has('theme')) this.syncTheme();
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
    this.syncHostAttrs();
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
    this.syncHostAttrs();
    if (value === previousValue) return;
    this.emit('change', { value, previousValue });
    if (this.announceChange)
      this.live.announce(
        value > 0
          ? this.valueText(value, this.scale)
          : this.message('ratingCleared'),
      );
  }

  private setHover(hoverValue: number | null): void {
    if (this.hover === hoverValue) return;
    this.hover = hoverValue;
    this.syncHostAttrs();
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
    if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Spacebar'
    ) {
      event.preventDefault();
      if (event.repeat) return;
      const target = this.hover ?? current;
      if (target === 0) return;
      if (target === current) {
        if (this.allowClear) this.commit(0);
      } else this.commit(target);
      this.setHover(null);
      return;
    }
    let next: number;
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

  /** Accessible name: `aria-labelledby` text, then `label`, then `aria-label`; `''` when none. */
  private groupName(): string {
    const ids = (this.ariaLabelledby ?? '').split(/\s+/).filter(Boolean);
    if (ids.length > 0) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ids
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return this.label || (this.ariaLabel ?? '').trim() || '';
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
    const named = this.groupName();
    const name = named || this.message('ratingField');
    if (!named && this.interactive) {
      if (!this.warnedName && isDevMode() && notProduction()) {
        this.warnedName = true;
        devWarn(
          'war-rating',
          'no accessible name: set label, aria-label or aria-labelledby.',
        );
      }
    } else this.warnedName = false;
    const custom = this.customIcon;
    const glyph = (on: boolean) =>
      custom
        ? html`<span
            class="glyph ${on ? 'on' : 'off'}"
            part="icon"
            aria-hidden="true"
            >${custom.cloneNode(true)}</span
          >`
        : svg`<svg class=${on ? 'on' : 'off'} part="icon" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
    const items = Array.from({ length: max }, (_, i) => {
      const filled = Math.min(1, Math.max(0, shown - i));
      const fill = filled >= 1 ? 'full' : filled > 0 ? 'half' : 'none';
      return html`<span
        class="item"
        part=${fill === 'none' ? 'item item-inactive' : 'item item-active'}
        data-fill=${fill}
        ?data-unstyled=${this.unstyled}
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
    const formatted = formatReadout(this.labelFormat, shown, max);
    const caption = tooltip
      ? html`<bdi dir="auto">${tooltip}</bdi>`
      : formatted
        ? html`<bdi dir="ltr">${formatted}</bdi>`
        : html`<bdi dir="ltr"
            >${this.message('ratingScore', {
              value: this.num(shown),
              max: this.num(max),
            })}</bdi
          >`;
    return html`<div
      class="base"
      part="base container"
      dir=${direction}
      data-density=${this.effectiveDensity}
      data-theme-resolved=${this.resolvedTheme}
      ?data-unstyled=${this.unstyled}
      ?data-war-hovering=${this.hover !== null}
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
      data-motion=${this.motionReduced ? 'reduce' : 'full'}
      data-interactive=${String(this.interactive)}
      ?data-disabled=${this.disabled}
      @keydown=${(event: KeyboardEvent) => this.onKeyDown(event)}
      @pointerleave=${() => this.setHover(null)}
    >
      <span class="items" part="group">${items}</span>
      <slot name="icon" @slotchange=${() => this.refreshIcon()}></slot>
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

/** The element type of `<war-rating>`. */
export type WarRatingElement = WarRating;

defineWarElement('rating', WarRating);

/**
 * Registers the rating under a custom tag name (for micro-frontends). It is
 * idempotent: an already defined tag is left untouched and never throws.
 */
export function registerWarRating(tagName = 'war-rating'): string {
  const registry = globalThis.customElements;
  if (!registry || registry.get(tagName)) return tagName;
  registry.define(tagName, class extends WarRating {});
  return tagName;
}
