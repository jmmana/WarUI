/**
 * Range slider histogram feature: data binning and histogram bar rendering.
 *
 * Extracted from war-range-slider.ts so applications that do not pass
 * `histogram` or `data` do not pay for binning and histogram rendering.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { binData } from '../range-slider-model.js';
import type { WarRangeSlider } from '../war-range-slider.js';

interface HostInternals {
  visible: boolean;
  shownBounds: { min: number; max: number };
  histogram: readonly number[] | null;
  data: readonly number[] | null;
  bins: number;
  maxPoints: number;
  points: number[];
  text(key: string, values?: MessageValues): string;
}

export function render(host: WarRangeSlider) {
  const self = host as unknown as HostInternals;
  if (!self.visible) return nothing;
  const { min, max } = self.shownBounds;
  let counts: readonly number[] = self.histogram ?? [];
  let note = '';
  if (!counts.length && self.data?.length) {
    const result = binData(self.data, self.bins, min, max, self.maxPoints);
    counts = result.counts;
    if (self.data.length > counts.length * 100)
      note = self.text('rangeSliderSummarised', {
        total: result.total,
        bins: counts.length,
      });
  }
  if (!counts.length) return nothing;
  const peak = Math.max(...counts, 1);
  const from = self.points[0] ?? min;
  const to = self.points.at(-1) ?? max;
  return html`<div class="histogram" part="histogram" aria-hidden="true">
      ${counts.map((count, i) => {
        const middle = min + ((i + 0.5) / counts.length) * (max - min);
        return html`<span
          ?data-in=${middle >= from && middle <= to}
          style=${styleMap({ '--h': `${(count / peak) * 100}%` })}
        ></span>`;
      })}
    </div>
    ${note ? html`<small>${note}</small>` : nothing}`;
}
