import {
  normalizeTokenMap,
  type WarTextAreaBrandInput,
  type WarTextAreaColorPalette,
} from './text-area-theming-helpers.js';
import {
  booleanDefaultTrue,
  localizedNumberConverter,
} from './text-area-converters.js';

/** Reactive properties of the text area: accessibility, theming and internationalization. */
export const textAreaThemeProperties = {
  ariaDescribedby: { type: String, attribute: 'aria-describedby' },
  hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
  announceLevel: { type: String, attribute: 'announce-level', reflect: true },
  textAlternative: {
    type: String,
    attribute: 'text-alternative',
    reflect: true,
  },
  lineSemantics: { type: Boolean, attribute: 'line-semantics', reflect: true },
  pointerDisabled: {
    type: Boolean,
    attribute: 'pointer-disabled',
    reflect: true,
  },
  tooltip: { type: String, reflect: true },
  tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
  showOnFocus: { attribute: 'show-on-focus', converter: booleanDefaultTrue },
  showOnHover: { attribute: 'show-on-hover', converter: booleanDefaultTrue },
  forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
  motion: { type: String, reflect: true },
  touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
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
  deferExternalUpdates: {
    type: Boolean,
    attribute: 'defer-external-updates',
    reflect: true,
  },
};
