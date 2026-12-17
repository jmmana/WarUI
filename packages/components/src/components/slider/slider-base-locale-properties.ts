import { defaultTrueConverter } from './slider-model.js';
import { type WarSliderDateFormat, type WarSliderMessage, type WarSliderNumberFormat } from './slider-i18n.js';
import { type PropertyDeclarations } from 'lit';
import { SliderValueValidationPropertiesBase } from './slider-base-value-validation-properties.js';

/** Declares the locale, formatting, announcement and text layout properties of the slider. */
export class SliderLocalePropertiesBase extends SliderValueValidationPropertiesBase {
  static override properties: PropertyDeclarations = {
    locale: {},
    numberFormat: {
      attribute: 'number-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.NumberFormatOptions;
            } catch {
              return null;
            }
          }
          return trimmed as WarSliderNumberFormat;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    dateFormat: {
      attribute: 'date-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.DateTimeFormatOptions;
            } catch {
              return null;
            }
          }
          return trimmed as WarSliderDateFormat;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    calendar: {},
    bidi: { reflect: true },
    isolate: {
      converter: defaultTrueConverter,
      reflect: true,
    },
    numberingSystem: { attribute: 'numbering-system' },
    messageFormat: {
      attribute: 'message-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{') && trimmed.includes('"type"')) {
            try {
              return JSON.parse(trimmed) as WarSliderMessage;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
    pluralRules: {
      attribute: 'plural-rules',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.PluralRulesOptions;
            } catch {
              return null;
            }
          }
          if (trimmed === 'ordinal' || trimmed === 'cardinal') {
            return { type: trimmed } as Intl.PluralRulesOptions;
          }
          return null;
        },
      },
    },
    messages: { attribute: false },
    unitSystem: { attribute: 'unit-system', reflect: true },
    collator: {
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'asc' || trimmed === 'desc') return trimmed;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.CollatorOptions;
            } catch {
              return true;
            }
          }
          return true;
        },
      },
    },
    abbreviate: {
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return false;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (trimmed === '' || trimmed === 'true') return true;
          const num = Number(trimmed);
          return Number.isFinite(num) && num > 0 ? num : true;
        },
      },
    },
    pseudoLocale: {
      attribute: 'pseudo-locale',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return false;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (
            trimmed === 'expand' ||
            trimmed === 'rtl' ||
            trimmed === 'accent' ||
            trimmed === 'bidi'
          ) {
            return trimmed;
          }
          return true;
        },
      },
    },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height' },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
    announceChange: { type: Boolean, attribute: 'announce-change' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
  };

  declare locale: string;

  declare numberFormat:
    | Intl.NumberFormatOptions
    | 'standard'
    | 'compact'
    | 'scientific'
    | 'engineering'
    | null;

  declare dateFormat:
    | 'short'
    | 'medium'
    | 'long'
    | 'full'
    | 'relative'
    | Intl.DateTimeFormatOptions
    | null;

  declare calendar: string;

  declare bidi: 'auto' | 'isolate' | 'plaintext' | 'off';

  declare isolate: boolean;

  declare numberingSystem: string;

  declare messageFormat:
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
    | null;

  declare pluralRules:
    | Intl.PluralRulesOptions
    | ((count: number, locale: string) => string)
    | null;

  declare messages: Record<
    string,
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
  > | null;

  declare unitSystem: 'auto' | 'metric' | 'imperial' | 'us' | 'uk';

  declare collator: boolean | 'asc' | 'desc' | Intl.CollatorOptions | null;

  declare abbreviate: boolean | number | null;

  declare pseudoLocale: boolean | 'expand' | 'rtl' | 'accent' | 'bidi' | null;

  declare writingMode:
    | 'horizontal-tb'
    | 'vertical-rl'
    | 'vertical-lr'
    | 'sideways-rl'
    | 'sideways-lr';

  declare lineHeight: number | string | null;

  declare maxLabelLength: number | null;

  declare announceChange: boolean;

  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';

  declare textAlternative: 'sr-only' | 'visible' | 'hidden';

  constructor() {
    super();
    this.locale = '';
    this.numberFormat = null;
    this.dateFormat = null;
    this.calendar = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.numberingSystem = '';
    this.messageFormat = null;
    this.pluralRules = null;
    this.messages = null;
    this.unitSystem = 'auto';
    this.collator = null;
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.maxLabelLength = null;
    this.announceChange = false;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
  }
}
