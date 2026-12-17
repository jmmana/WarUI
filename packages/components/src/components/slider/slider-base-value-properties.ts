import { WarElement } from '../../base/war-element.js';

/** Declares the value, locale and accessibility properties of the slider. */
export class SliderValuePropertiesBase extends WarElement {
  declare value: number | string | Date | null;

  declare defaultValue: number | string | Date | null;

  declare min: number | string | Date | null;

  declare max: number | string | Date | null;

  declare step: number | null;

  declare precision: number | null;

  declare type: 'number' | 'date' | 'time' | 'duration';

  declare format:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;

  declare timeZone: string;

  declare stops: readonly (string | number | Record<string, unknown>)[] | null;

  declare labelField: string;

  declare valueField: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare disabledReason: string;

  declare readOnlyReason: string;

  declare controlled: boolean;

  declare displayAs: 'value' | 'percentage' | 'relative';

  declare relativeBase: number | null;

  declare reverse: boolean;

  declare orientation: 'horizontal' | 'vertical';

  declare syncWith: HTMLElement | string | null;

  declare showValue: boolean;

  declare name: string;

  declare label: string;

  declare ariaLabel: string | null;

  declare ariaLabelledby: string | null;

  declare ariaDescribedby: string | null;

  declare ariaPosinset: number | null;

  declare ariaSetsize: number | null;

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
}
