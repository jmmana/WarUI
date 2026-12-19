import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { WarSliderUnitSystem, WarSliderUnitConversion } from './slider-i18n-types.js';

/** Resolves the effective unit system (`metric`, `imperial`, `us`, or `uk`) for a locale. */
export function resolveUnitSystem(
  unitSystem: WarSliderUnitSystem,
  locale: string,
): Exclude<WarSliderUnitSystem, 'auto'> {
  if (unitSystem !== 'auto') return unitSystem;
  const region = new Intl.Locale(resolveLocale(locale)).maximize().region ?? '';
  if (region === 'US' || region === 'LR' || region === 'MM') return 'us';
  if (region === 'GB') return 'uk';
  return 'metric';
}


interface UnitPair {
  metric: string;
  imperial: string;
  toImperial: (v: number) => number;
  toMetric: (v: number) => number;
}


const UNIT_PAIRS: readonly UnitPair[] = [
  {
    metric: 'kilometer',
    imperial: 'mile',
    toImperial: (v) => v * 0.621371,
    toMetric: (v) => v / 0.621371,
  },
  {
    metric: 'meter',
    imperial: 'foot',
    toImperial: (v) => v * 3.28084,
    toMetric: (v) => v / 3.28084,
  },
  {
    metric: 'centimeter',
    imperial: 'inch',
    toImperial: (v) => v * 0.393701,
    toMetric: (v) => v / 0.393701,
  },
  {
    metric: 'kilogram',
    imperial: 'pound',
    toImperial: (v) => v * 2.20462,
    toMetric: (v) => v / 2.20462,
  },
  {
    metric: 'gram',
    imperial: 'ounce',
    toImperial: (v) => v * 0.035274,
    toMetric: (v) => v / 0.035274,
  },
  {
    metric: 'liter',
    imperial: 'gallon',
    toImperial: (v) => v * 0.264172,
    toMetric: (v) => v / 0.264172,
  },
  {
    metric: 'milliliter',
    imperial: 'fluid-ounce',
    toImperial: (v) => v * 0.033814,
    toMetric: (v) => v / 0.033814,
  },
  {
    metric: 'celsius',
    imperial: 'fahrenheit',
    toImperial: (v) => (v * 9) / 5 + 32,
    toMetric: (v) => ((v - 32) * 5) / 9,
  },
  {
    metric: 'kilometer-per-hour',
    imperial: 'mile-per-hour',
    toImperial: (v) => v * 0.621371,
    toMetric: (v) => v / 0.621371,
  },
];


/** Converts a unit value when an explicit `unitSystem` (`metric`/`imperial`/`us`/`uk`) differs from the unit. */
export function convertSliderUnit(
  value: number,
  unit: string,
  unitSystem: WarSliderUnitSystem,
): WarSliderUnitConversion {
  const trimmed = unit.trim();
  if (!trimmed || unitSystem === 'auto') {
    return { value, unit: trimmed, converted: false, originalUnit: trimmed };
  }
  const wantImperial = unitSystem === 'imperial' || unitSystem === 'us';
  const wantMetric = unitSystem === 'metric';
  const pair = UNIT_PAIRS.find(
    (p) => p.metric === trimmed || p.imperial === trimmed,
  );
  if (!pair) {
    return { value, unit: trimmed, converted: false, originalUnit: trimmed };
  }
  if (wantImperial && trimmed === pair.metric) {
    return {
      value: pair.toImperial(value),
      unit: pair.imperial,
      converted: true,
      originalUnit: trimmed,
    };
  }
  if (unitSystem === 'uk' && trimmed === pair.metric && pair.metric === 'kilometer') {
    return {
      value: pair.toImperial(value),
      unit: pair.imperial,
      converted: true,
      originalUnit: trimmed,
    };
  }
  if (wantMetric && trimmed === pair.imperial) {
    return {
      value: pair.toMetric(value),
      unit: pair.metric,
      converted: true,
      originalUnit: trimmed,
    };
  }
  return { value, unit: trimmed, converted: false, originalUnit: trimmed };
}
