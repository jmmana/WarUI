/**
 * Range slider ticks feature: tick mark generation and rendering.
 *
 * Extracted from war-range-slider.ts so applications that do not configure
 * `ticks`, `stops`, or `tickFormat` do not pay for tick computation.
 */
import { html, nothing } from 'lit';
import { computeTicks } from '../../slider/slider-model.js';
import type {
  WarRangeSlider,
  WarRangeSliderTextFormat,
} from '../war-range-slider.js';

interface StopItem {
  index: number;
  label: string;
}

interface HostInternals {
  visible: boolean;
  orientation: WarRangeSlider['orientation'];
  shownBounds: { min: number; max: number };
  stopList: StopItem[];
  ticks: WarRangeSlider['ticks'];
  rules: { step: number };
  scale: WarRangeSlider['scale'];
  scaleExponent: WarRangeSlider['scaleExponent'];
  scaleFn: WarRangeSlider['scaleFn'];
  axis: WarRangeSlider['axis'];
  type: WarRangeSlider['type'];
  language: string;
  timeZone: string;
  width: number;
  tickFormat: WarRangeSlider['tickFormat'];
  formatValue(raw: number): string;
  fail(error: unknown): void;
  spot(raw: number): string;
  custom(fn: WarRangeSliderTextFormat, raw: number): string;
}

/** Builds the tick list from the stops or from the scale configuration. */
function computeTickList(self: HostInternals) {
  const { min, max } = self.shownBounds;
  const stops = self.stopList;
  return stops.length
    ? stops.map((s) => ({
        rawValue: s.index,
        major: true,
        showLabel: true,
        label: s.label,
      }))
    : computeTicks({
        ticks: self.ticks,
        minorTicks: 0,
        min,
        max,
        step: self.rules.step,
        scale: self.scale,
        scaleExponent: self.scaleExponent,
        scaleFn: self.scaleFn,
        axis: self.axis,
        type: self.type,
        locale: self.language,
        timeZone: self.timeZone || 'UTC',
        trackWidth: self.width,
        formatTick: (raw) => self.formatValue(raw),
        tickFormat: self.tickFormat as never,
      });
}

export function render(host: WarRangeSlider) {
  const self = host as unknown as HostInternals;
  if (!self.visible || self.orientation === 'vertical') return nothing;
  const stops = self.stopList;
  let ticks;
  try {
    ticks = computeTickList(self);
  } catch (error) {
    self.fail(error);
    return nothing;
  }
  if (!ticks.length) return nothing;
  return html`<div class="ticks" aria-hidden="true">
    ${ticks.map(
      (tick) =>
        html`<span class="tick" part="tick" style=${self.spot(tick.rawValue)}>
          ${
            tick.showLabel
              ? html`<span
                  >${
                    stops.length || !self.tickFormat
                      ? tick.label
                      : self.custom(self.tickFormat, tick.rawValue)
                  }</span
                >`
              : nothing
          }
        </span>`,
    )}
  </div>`;
}
