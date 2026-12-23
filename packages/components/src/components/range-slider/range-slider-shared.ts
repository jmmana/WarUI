import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { parseRangeValue } from './range-slider-model.js';
import type { WarRangeSliderBounds } from './range-slider-types.js';

/** Message catalog shared by every range slider. */
export const RANGE_SLIDER_CATALOG = new Messages();

/** Bounds already loaded, by bounds key. */
export const BOUNDS_CACHE = new Map<string, WarRangeSliderBounds>();

/** Attribute converter that parses a list of thumb values. */
export const LIST_CONVERTER = {
  fromAttribute: parseRangeValue,
};
