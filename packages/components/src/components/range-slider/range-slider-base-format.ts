import { formatSliderValue } from '../slider/slider-model.js';
import type { WarRangeSliderTextFormat } from './range-slider-types.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseModel } from './range-slider-base-model.js';

/** Value formatting and descriptions of the range slider. */
export abstract class WarRangeSliderBaseFormat extends WarRangeSliderBaseModel {
  /** Formats one internal number the way the slider shows it. */
  formatValue(raw: number, spoken = false): string {
    const host = getRangeSliderHost(this);
    const { min, max } = host.bounds;
    const rules = host.rules;
    try {
      if (host.lazyFormat) return host.lazyFormat(raw, host.language);
      return formatSliderValue({
        rawValue: raw,
        min,
        max,
        type: this.type,
        displayAs: this.displayAs,
        relativeBase: min,
        precision: rules.precision,
        precisionExplicit: this.precision !== null,
        locale: host.language,
        timeZone: this.timeZone || (this.type === 'number' ? '' : 'UTC'),
        format: this.format || null,
        numberFormat: this.numberFormat,
        dateFormat: this.dateFormat,
        calendar: this.calendar,
        numberingSystem: this.numberingSystem,
        unit: this.unit,
        unitSystem: this.unitSystem,
        abbreviate: this.abbreviate,
        currency: this.currency,
        stops: host.stopList,
        spoken,
      });
    } catch (error) {
      host.fail(error);
      return String(raw);
    }
  }
  private custom(
    formatter: WarRangeSliderTextFormat | null,
    raw: number,
  ): string | null {
    const host = getRangeSliderHost(this);
    if (!formatter) return null;
    try {
      return formatter(raw, host.language);
    } catch (error) {
      host.fail(error);
      return null;
    }
  }
  private thumbText(index: number, spoken = false): string {
    const host = getRangeSliderHost(this);
    const value = host.externalOf(host.points);
    const position =
      this.mode === 'at-least' ? 0 : this.mode === 'at-most' ? 1 : index;
    if (value[position] === null) return host.text('rangeSliderAny');
    return this.formatValue(host.points[index]!, spoken);
  }
  /** The range as one phrase, such as "20 to 80" or "At least 5". */
  describe(): string {
    const host = getRangeSliderHost(this);
    if (!host.points.length) return host.text('rangeSliderAll');
    const value = host.externalOf(host.points);
    if (this.summary)
      return this.summary
        .replace('{from}', this.thumbText(0))
        .replace('{to}', this.thumbText(host.points.length - 1));
    if (this.mode === 'single') return this.thumbText(0);
    const first = value[0];
    const last = value.at(-1);
    if (first === null && last === null) return host.text('rangeSliderAll');
    if (last === null)
      return host.text('rangeSliderAtLeast', { from: this.thumbText(0) });
    if (first === null)
      return host.text('rangeSliderAtMost', {
        to: this.formatValue(host.points.at(-1)!),
      });
    if (host.points.length > 2)
      return host.points.map((_, i) => this.thumbText(i)).join(', ');
    return host.text('rangeSliderBetween', {
      from: this.thumbText(0),
      to: this.thumbText(1),
    });
  }
  private pointsText(points: readonly number[]): string {
    return points.map((p) => this.formatValue(p)).join(' – ');
  }
  /** Text for the change since the last `markPristine()` or default. */
  describeChanges(): string {
    const host = getRangeSliderHost(this);
    const before = host.initial ?? host.points;
    if (before.join() === host.points.join()) return '';
    return host.text('rangeSliderChanged', {
      from: this.pointsText(before),
      to: this.pointsText(host.points),
    });
  }
}
