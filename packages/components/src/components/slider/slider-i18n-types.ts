import type { Message } from '@warlockcode/warui-core';

export type WarSliderMessage = Message;

export type WarSliderPluralRules =
  | Intl.PluralRulesOptions
  | ((count: number, locale: string) => string)
  | null;

export type WarSliderUnitSystem = 'auto' | 'metric' | 'imperial' | 'us' | 'uk';

export type WarSliderBidiMode = 'auto' | 'isolate' | 'plaintext' | 'off';

export type WarSliderPseudoLocale =
  | boolean
  | 'expand'
  | 'rtl'
  | 'accent'
  | 'bidi'
  | null;

export type WarSliderWritingMode =
  | 'horizontal-tb'
  | 'vertical-rl'
  | 'vertical-lr'
  | 'sideways-rl'
  | 'sideways-lr';

export type WarSliderCollator =
  | boolean
  | 'asc'
  | 'desc'
  | Intl.CollatorOptions
  | null;

export type WarSliderNumberFormat =
  | Intl.NumberFormatOptions
  | 'standard'
  | 'compact'
  | 'scientific'
  | 'engineering'
  | null;

export type WarSliderDateFormat =
  | 'short'
  | 'medium'
  | 'long'
  | 'full'
  | 'relative'
  | Intl.DateTimeFormatOptions
  | null;


export interface WarSliderLocaleInfo {
  locale: string;
  direction: 'ltr' | 'rtl';
  calendar: string;
  numberingSystem: string;
  unitSystem: Exclude<WarSliderUnitSystem, 'auto'>;
  weekStart: number;
}


export interface WarSliderUnitConversion {
  value: number;
  unit: string;
  converted: boolean;
  originalUnit: string;
}
