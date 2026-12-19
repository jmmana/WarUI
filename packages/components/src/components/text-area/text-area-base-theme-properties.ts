import { normalizeTokenMap, type WarTextAreaBrandInput, type WarTextAreaColorPalette } from './text-area-theming-helpers.js';
import { booleanDefaultTrue, localizedNumberConverter } from './text-area-converters.js';
import type { Message } from '@warlockcode/warui-core';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseLoadingProperties } from './text-area-base-loading-properties.js';

/** Theme, locale and formatting properties of the text area.
 *
 * @attr {'light' | 'dark' | 'auto' | 'high-contrast'} theme - Explicit visual theme (`light`, `dark`, `auto`, or `high-contrast`).
 * @attr {string} tokens - JSON object or CSS custom-property dictionary overriding `--war-text-area-*` tokens.
 * @attr {string} brand - Brand hex color or JSON brand theme configuration (`{ color, radius, font, scheme }`).
 * @attr {string} palette - Built-in (`blues`, `orange-blue`, `okabe-ito`, `brand`) or custom palette.
 * @attr {'auto' | 'accessible' | 'sequential' | 'diverging' | 'categorical'} color-scale - Palette scale mode for limit and text indicators.
 * @attr {number} font-scale - Multiplier (`0.5` to `3`) scaling typography tokens in `rem`.
 * @attr {string} nonce - CSP nonce used when falling back to `<style>` elements and strict CSP mode.
 * @attr {boolean} strict-csp - Avoids inline `style` attributes on internal markup for strict Content Security Policies.
 * @attr {string} date - Optional ISO date string or timestamp formatted using `locale`, `dateFormat`, `calendar`, and `time-zone`.
 * @attr {string} calendar - Calendar system for formatted dates (e.g. `gregory`, `islamic-umalqura`, `japanese`, `hebrew`).
 * @attr {string} time-zone - IANA time zone for formatted dates (e.g. `UTC`, `Asia/Riyadh`).
 * @attr {'isolate' | 'plaintext' | 'none'} bidi - Bidirectional isolation mode (`isolate`, `plaintext`, or `none`).
 * @attr {boolean} isolate - Isolates mixed-direction labels and values (defaults to `true`).
 * @attr {string} numbering-system - Numbering system for displayed digits (e.g. `arab`, `deva`, `latn`).
 * @attr {string} currency - ISO 4217 currency code for localized currency display.
 * @attr {string} unit - Measurement unit identifier for localized unit display (e.g. `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Preferred measurement unit system (`metric` or `imperial`).
 * @attr {number} abbreviate - Maximum grapheme length for abbreviated labels while preserving full titles.
 * @attr {boolean} pseudo-locale - Enables expanded pseudo-locale rendering for overflow and untranslated-text QA.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode for labels and tall/vertical scripts.
 */
export abstract class TextAreaBaseThemeProperties extends TextAreaBaseLoadingProperties {
  static override properties: PropertyDeclarations = {
    theme: { type: String, reflect: true },

    tokens: {
      converter: {
        fromAttribute(value: string | null): Record<string, string> | undefined {
          if (!value) return undefined;
          const parsed = normalizeTokenMap(value);
          return Object.keys(parsed).length > 0 ? parsed : undefined;
        },
      },
    },

    brand: {
      converter: {
        fromAttribute(
          value: string | null,
        ): string | WarTextAreaBrandInput | undefined {
          if (!value) return undefined;
          const trimmed = value.trim();
          if (trimmed.startsWith('{')) {
            try {
              const parsed = JSON.parse(trimmed) as WarTextAreaBrandInput;
              if (parsed && typeof parsed === 'object') return parsed;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },

    palette: {
      converter: {
        fromAttribute(
          value: string | null,
        ): string | WarTextAreaColorPalette | undefined {
          if (!value) return undefined;
          const trimmed = value.trim();
          if (trimmed.startsWith('{')) {
            try {
              const parsed = JSON.parse(trimmed) as WarTextAreaColorPalette;
              if (parsed && typeof parsed === 'object') return parsed;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },

    colorScale: { type: String, attribute: 'color-scale', reflect: true },

    fontScale: { type: Number, attribute: 'font-scale' },

    nonce: { type: String },

    strictCsp: { type: Boolean, attribute: 'strict-csp', reflect: true },

    numberFormat: { attribute: false },

    date: { type: String },

    dateFormat: { attribute: false },

    calendar: { type: String, reflect: true },

    timeZone: { type: String, attribute: 'time-zone', reflect: true },

    bidi: { type: String, reflect: true },

    isolate: { converter: booleanDefaultTrue },

    numberingSystem: {
      type: String,
      attribute: 'numbering-system',
      reflect: true,
    },

    messages: { attribute: false },

    messageFormat: { attribute: false },

    pluralRules: { attribute: false },

    currency: { type: String, reflect: true },

    unit: { type: String, reflect: true },

    unitSystem: { type: String, attribute: 'unit-system', reflect: true },

    collator: { attribute: false },

    abbreviate: { converter: localizedNumberConverter, reflect: true },

    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },

    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
  };

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';

  declare tokens: Record<string, string> | undefined;

  declare brand:
    | string
    | { color: string; radius?: string; font?: string; scheme?: 'light' | 'dark' }
    | undefined;

  declare palette:
    | string
    | {
        kind: 'sequential' | 'diverging' | 'categorical';
        colors: readonly string[];
        colorBlindSafe?: boolean;
      }
    | undefined;

  declare colorScale:
    | 'auto'
    | 'accessible'
    | 'sequential'
    | 'diverging'
    | 'categorical';

  declare fontScale: number;

  declare nonce: string;

  declare strictCsp: boolean;

  /** @type {Intl.NumberFormatOptions} */
  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare date: string;

  /** @type {Intl.DateTimeFormatOptions} */
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string;

  declare timeZone: string;

  declare bidi: 'isolate' | 'plaintext' | 'none';

  declare isolate: boolean;

  declare numberingSystem: string;

  /** @type {Record<string, unknown>} */
  declare messages: Readonly<Record<string, Message>> | undefined;

  /** @type {unknown} */
  declare messageFormat: Message | undefined;

  /** @type {Intl.PluralRulesOptions} */
  declare pluralRules: Intl.PluralRulesOptions | undefined;

  declare currency: string;

  declare unit: string;

  declare unitSystem: 'metric' | 'imperial' | undefined;

  /** @type {Intl.CollatorOptions} */
  declare collator: Intl.CollatorOptions | undefined;

  declare abbreviate: number | undefined;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  constructor() {
    super();
    this.theme = 'auto';
    this.tokens = undefined;
    this.brand = undefined;
    this.palette = undefined;
    this.colorScale = 'auto';
    this.fontScale = 1;
    this.nonce = '';
    this.strictCsp = false;
    this.numberFormat = undefined;
    this.date = '';
    this.dateFormat = undefined;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'isolate';
    this.isolate = true;
    this.numberingSystem = '';
    this.messages = undefined;
    this.messageFormat = undefined;
    this.pluralRules = undefined;
    this.currency = '';
    this.unit = '';
    this.unitSystem = undefined;
    this.collator = undefined;
    this.abbreviate = undefined;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
  }

}
