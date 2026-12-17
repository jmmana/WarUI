export const TEXT_AREA_BIDI_MODES = ['isolate', 'plaintext', 'none'] as const;

export type WarTextAreaBidi = (typeof TEXT_AREA_BIDI_MODES)[number];

export const TEXT_AREA_UNIT_SYSTEMS = ['metric', 'imperial'] as const;

export type WarTextAreaUnitSystem = (typeof TEXT_AREA_UNIT_SYSTEMS)[number];

export const TEXT_AREA_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
] as const;

export type WarTextAreaWritingMode = (typeof TEXT_AREA_WRITING_MODES)[number];

export interface WarTextAreaLocaleChangeDetail {
  locale: string;
  previous: string;
  direction: 'ltr' | 'rtl';
}

export interface WarTextAreaNumberOptions {
  locale: string;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
}

export interface WarTextAreaDateOptions {
  locale: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  calendar?: string;
  timeZone?: string;
  numberingSystem?: string;
}

export interface WarTextAreaQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarTextAreaUnitSystem;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
  unitDisplay?: 'short' | 'narrow' | 'long';
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
}

export const BIDI_SET = new Set<string>(TEXT_AREA_BIDI_MODES);

export const UNIT_SYSTEM_SET = new Set<string>(TEXT_AREA_UNIT_SYSTEMS);

export const WRITING_MODE_SET = new Set<string>(TEXT_AREA_WRITING_MODES);

export const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  centimeter: { unit: 'inch', factor: 0.393701 },
  millimeter: { unit: 'inch', factor: 0.0393701 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  gram: { unit: 'ounce', factor: 0.035274 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};

export const TALL_SCRIPT_PATTERN =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0D7F\u0E00-\u0FFF\u1000-\u109F]/u;
