import { type TemplateResult } from 'lit';
import { type PaletteName } from '@warlockcode/warui-themes';
import { type WarSliderDateFormat, type WarSliderNumberFormat } from '../slider/slider-i18n.js';
import { type WarRangeSliderValue } from './range-slider-model.js';

export type WarRangeSliderSource =
  | 'pointer'
  | 'track'
  | 'keyboard'
  | 'wheel'
  | 'input'
  | 'button'
  | 'preset'
  | 'api'
  | 'sync'
  | 'restore';

export interface WarRangeSliderChangeDetail {
  value: WarRangeSliderValue;
  /** Internal numbers (dates as milliseconds, times as seconds). */
  raw: readonly number[];
  index: number;
  source: WarRangeSliderSource;
  programmatic: boolean;
}

export type WarRangeSliderNumberFormat = WarSliderNumberFormat;

export type WarRangeSliderDateFormat = WarSliderDateFormat;

export type WarRangeSliderPalette = PaletteName | '';

export type WarRangeSliderThumbTemplate = (
  index: number,
  text: string,
) => TemplateResult | string;

export interface WarRangeSliderBounds {
  min: number | string;
  max: number | string;
}

export interface WarRangeSliderPreset {
  label: string;
  value: WarRangeSliderValue;
}

export interface WarRangeSliderSegment {
  tone?: 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
  label?: string;
}

export interface WarRangeSliderMarker {
  value: number | string;
  label?: string;
}

export interface WarRangeSliderZone {
  from: number | string;
  to: number | string;
  label?: string;
}

export type WarRangeSliderValidator = (
  value: WarRangeSliderValue,
) => string | null | undefined;

export type WarRangeSliderTextFormat = (raw: number, locale: string) => string;

export interface WarRangeSliderState {
  value: WarRangeSliderValue;
  raw: readonly number[];
  min: number;
  max: number;
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  disabled: boolean;
  readOnly: boolean;
  busy: boolean;
  errors: readonly string[];
  warnings: readonly string[];
}
