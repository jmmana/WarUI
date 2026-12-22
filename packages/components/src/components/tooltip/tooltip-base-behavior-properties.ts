import type { PropertyDeclarations } from 'lit';
import { parseNumber } from './tooltip-locale.js';
import { parseDefaultTrue } from './tooltip-placement-reference.js';
import { TooltipThemePropertiesBase } from './tooltip-base-theme-properties.js';

/**
 * Declares the shortcut, delay, size and density properties of the tooltip.
 * @attr {string} density - `compact`, `comfortable`, `spacious` or `normal` (default), which inherits the nearest `data-war-density` region. Buttons keep `--war-tooltip-min-target-size`.
 */
export class TooltipBehaviorPropertiesBase extends TooltipThemePropertiesBase {
  static override properties: PropertyDeclarations = {
    shortcut: { type: String },
    type: { type: String },
    icon: { type: String },
    interactive: { type: Boolean, reflect: true },
    image: { type: String },
    imageAlt: { type: String, attribute: 'image-alt' },
    loading: { type: Boolean, reflect: true },
    maxLines: { type: Number, attribute: 'max-lines' },
    maxHeight: { type: String, attribute: 'max-height' },
    showMore: { type: Boolean, attribute: 'show-more' },
    value: {
      converter: (text: string | null) =>
        text === null ? Number.NaN : (parseNumber(text) ?? Number.NaN),
    },
    format: { type: String },
    locale: { type: String },
    numberingSystem: { attribute: 'numbering-system' },
    unitSystem: { attribute: 'unit-system' },
    calendar: { type: String },
    timeZone: { attribute: 'time-zone' },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    bidi: { type: String },
    isolate: { type: Boolean, converter: parseDefaultTrue },
    maxChars: { type: Number, attribute: 'max-chars' },
    abbreviate: { type: Boolean },
    pseudoLocale: { attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    pluralRules: { attribute: false },
    messageFormat: { attribute: false },
    messages: { attribute: false },
    currency: { type: String },
    unit: { type: String },
    rules: { type: String },
    context: { attribute: false },
    cache: { type: Boolean },
    size: { type: String },
    density: { type: String },
  };

  /** Shortcut such as `mod+s`; platform aliases adapt to Meta or Ctrl. */
  declare shortcut: string;

  /** Status type; the visible label keeps meaning in forced-colour modes. */
  declare type: 'default' | 'info' | 'success' | 'warning' | 'error';

  /** Optional text icon. If omitted, status types use a text symbol. */
  declare icon: string;

  /** Enables a nonmodal dialog tooltip with reachable links and actions. */
  declare interactive: boolean;

  /** Optional media preview URL. */
  declare image: string;

  /** Required text alternative for the media preview. */
  declare imageAlt: string;

  /** Shows a polite loading status while async content is being fetched. */
  declare loading: boolean;

  /** Number of lines shown before the optional show-more control. */
  declare maxLines: number;

  /** Maximum content height; overflow is scrollable. */
  declare maxHeight: string;

  /** Enables the accessible show-more control for clamped content. */
  declare showMore: boolean;

  /** Numeric value used by `format`. */
  declare value: number;

  /** Intl value format. */
  declare format: 'number' | 'currency' | 'percent' | 'date';

  /** BCP 47 locale of texts, values and direction; defaults to the page language. */
  declare locale: string;

  /** Digits of a numbering system such as `arab` or `deva`; data stays plain. */
  declare numberingSystem: string;

  /** Measurement system (`metric` or `imperial`) a known `unit` is converted to. */
  declare unitSystem: string;

  /** Calendar of dates, such as `islamic` or `buddhist`. */
  declare calendar: string;

  /** IANA time zone of dates. */
  declare timeZone: string;

  /** Shows dates as relative days such as "tomorrow". */
  declare relativeDate: boolean;

  /** Direction of the tooltip text; `auto` detects it per label. */
  declare bidi: 'auto' | 'ltr' | 'rtl';

  /** Isolates the text from the surrounding direction. */
  declare isolate: boolean;

  /** Shortens shown text beyond this many characters; the spoken text stays whole. */
  declare maxChars: number;

  /** Shortens to locale-cased initials instead of cutting in the middle. */
  declare abbreviate: boolean;

  /** Layout test mode that lengthens, mirrors and flags text; never spoken. */
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';

  /** Writing mode of the tooltip text. */
  // prettier-ignore
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr';

  /** Line height of the text; zero picks one that fits the script. */
  declare lineHeight: number;

  /** Options of the number format, such as compact notation. */
  declare numberFormat: Record<string, string | number | boolean> | undefined;

  /** Options of the date format. */
  declare dateFormat: Record<string, string | number | boolean> | undefined;

  /** Options of `sortLabels()`. */
  declare collator: Record<string, string | number | boolean> | undefined;

  /** Options of `pluralCategory()`, such as `{ type: 'ordinal' }`. */
  declare pluralRules: Intl.PluralRulesOptions | undefined;

  /** Plural or select template (argument `count`, filled from `value`) used as content. */
  declare messageFormat:
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
    | undefined;

  /** Message catalogs by language that replace built-in texts. */
  declare messages: Record<string, Record<string, unknown>> | undefined;

  /** ISO 4217 currency code when format is `currency`. */
  declare currency: string;

  /** Text unit appended to formatted values. */
  declare unit: string;

  /** JSON array of exact-match contextual rules; never evaluated as code. */
  declare rules: string;

  /** Context values read by exact-match rules. */
  declare context: Readonly<Record<string, string | number | boolean>>;

  /** Caches the most recently loaded async value for this instance. */
  declare cache: boolean;

  /** Text scale and padding preset. */
  declare size: 'small' | 'medium' | 'large';

  /** Spacing adjustment on top of the size preset. */
  declare density: 'normal' | 'compact' | 'comfortable' | 'spacious';

  constructor() {
    super();
    this.shortcut = '';
    this.type = 'default';
    this.icon = '';
    this.interactive = false;
    this.image = '';
    this.imageAlt = '';
    this.loading = false;
    this.maxLines = 0;
    this.maxHeight = '';
    this.showMore = false;
    this.value = Number.NaN;
    this.format = 'number';
    this.locale = '';
    this.numberingSystem = '';
    this.unitSystem = '';
    this.calendar = '';
    this.timeZone = '';
    this.relativeDate = false;
    this.bidi = 'auto';
    this.isolate = true;
    this.maxChars = 0;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.currency = 'USD';
    this.unit = '';
    this.rules = '';
    this.context = {};
    this.cache = true;
    this.size = 'medium';
    this.density = 'normal';
  }
}
