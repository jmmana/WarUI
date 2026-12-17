import { defaultTrueConverter } from './slider-model.js';
import type { WarSliderDateFormat, WarSliderMessage, WarSliderNumberFormat } from './slider-i18n.js';

/** Locale, number/date formatting, messages and text-handling properties. */
export const sliderLocaleProperties = {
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
};
