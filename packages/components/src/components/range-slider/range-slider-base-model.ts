import { normalizeStops, resolveBounds, resolveStep, resolvePrecision } from '../slider/slider-model.js';
import { type WarRangeSliderRules, toRawValue, type WarRangeSliderInput, type WarRangeSliderValue, normalizePoints, fromRawValue } from './range-slider-model.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { messageText } from '../../base/locale-format.js';
import { RANGE_SLIDER_CATALOG } from './range-slider-shared.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseState } from './range-slider-base-state.js';

/** Bounds, rules, thumb points and the value model of the range slider. */
export abstract class WarRangeSliderBaseModel extends WarRangeSliderBaseState {
  // ---- model ---------------------------------------------------------------

  private get stopList() {
    return normalizeStops(this.stops, this.labelField);
  }
  private get bounds(): { min: number; max: number } {
    return resolveBounds(this.min, this.max, this.type, this.stopList.length);
  }
  private get shownBounds(): { min: number; max: number } {
    const host = getRangeSliderHost(this);
    return host.view ? { min: host.view[0], max: host.view[1] } : this.bounds;
  }
  private get rules(): WarRangeSliderRules {
    const { min, max } = this.bounds;
    const stops = this.stopList.length;
    const step = resolveStep(this.step, this.type, stops);
    const unit = this.type === 'date' ? 86_400_000 : 1;
    const parse = (v: number | string) => toRawValue(v, this.type) ?? min;
    return {
      min,
      max,
      step,
      precision: resolvePrecision(this.precision, step, min, this.type),
      minGap: Math.max(0, this.minGap * unit),
      maxSpan: this.maxSpan === null ? null : this.maxSpan * unit,
      gapMode: this.gapMode,
      crossing: this.crossing,
      pullAlong: this.pullAlong,
      blocked: (this.blockedZones ?? []).map((z) => ({
        from: parse(z.from),
        to: parse(z.to),
      })),
    };
  }
  private get single(): boolean {
    return this.mode !== 'range';
  }
  private rawOf(input: WarRangeSliderInput | undefined): number | null {
    const stops = this.stopList;
    if (stops.length) {
      const found = stops.findIndex((s) => String(s.key) === String(input));
      return found >= 0 ? found : null;
    }
    return toRawValue(input, this.type);
  }
  private pointsOf(value: WarRangeSliderValue | null): number[] {
    const { min, max } = this.bounds;
    const list = value ?? [];
    let raw: number[];
    if (this.mode === 'at-most') raw = [this.rawOf(list.at(-1)) ?? max];
    else if (this.single) raw = [this.rawOf(list[0]) ?? min];
    else if (list.length > 2)
      raw = list.map((v) => this.rawOf(v)).filter((v) => v !== null);
    else raw = [this.rawOf(list[0]) ?? min, this.rawOf(list[1]) ?? max];
    return normalizePoints(raw, this.rules);
  }
  private externalOf(points: readonly number[]): WarRangeSliderValue {
    const { min, max } = this.bounds;
    const stops = this.stopList;
    const out = (raw: number) =>
      stops.length
        ? (stops[Math.round(raw)]?.key ?? raw)
        : fromRawValue(raw, this.type);
    if (this.mode === 'at-least') return [out(points[0] ?? min), null];
    if (this.mode === 'at-most') return [null, out(points[0] ?? max)];
    if (this.mode === 'single') return [out(points[0] ?? min)];
    return points.map((p, i) => {
      if (this.openStart && i === 0 && p <= min) return null;
      if (this.openEnd && i === points.length - 1 && p >= max) return null;
      return out(p);
    });
  }
  /** The value through `adapter.fromModel`, or the plain array. */
  get model(): unknown {
    const host = getRangeSliderHost(this);
    const value = this.externalOf(host.points);
    return this.adapter ? this.adapter.fromModel(value) : value;
  }
  set model(source: unknown) {
    this.value = this.adapter
      ? this.adapter.toModel(source as never)
      : (source as WarRangeSliderValue);
  }
  // ---- text ----------------------------------------------------------------

  private get language(): string {
    const host = getRangeSliderHost(this);
    return this.locale || host.localize.locale;
  }
  private text(key: string, values: MessageValues = {}): string {
    return messageText(
      RANGE_SLIDER_CATALOG,
      key,
      this.language,
      this.messages?.[key],
      values,
      this.pseudoLocale,
    );
  }
}
