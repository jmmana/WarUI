/** The text readout next to the stars: tooltip, custom format or score. */
import { html, nothing } from 'lit';
import type { WarRating } from '../war-rating.js';
import {
  formatReadout,
  normalizeTooltips,
  tooltipFor,
} from '../rating-value.js';

interface RatingInternals {
  showLabel: boolean;
  labelFormat: unknown;
  tooltips: unknown;
  num(value: number): string;
  message(key: string, values?: Record<string, string | number>): string;
}

export function render(host: WarRating, shown: number, max: number) {
  const h = host as unknown as RatingInternals;
  if (!h.showLabel) return nothing;
  const tooltip = tooltipFor(normalizeTooltips(h.tooltips), shown);
  const formatted = formatReadout(h.labelFormat, shown, max);
  const caption = tooltip
    ? html`<bdi dir="auto">${tooltip}</bdi>`
    : formatted
      ? html`<bdi dir="ltr">${formatted}</bdi>`
      : html`<bdi dir="ltr"
          >${h.message('ratingScore', {
            value: h.num(shown),
            max: h.num(max),
          })}</bdi
        >`;
  return html`<span class="label" part="label" aria-hidden="true"
    >${caption}</span
  >`;
}
