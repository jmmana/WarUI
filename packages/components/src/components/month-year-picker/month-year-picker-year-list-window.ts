import { html, nothing } from 'lit';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';

/** Resolves the first and last year rendered in the year list. */
export function resolveYearWindow(
  host: MonthYearPickerHost,
  minY: number,
  maxY: number,
  buf: number,
): { startY: number; endY: number } {
  if (host.virtualize) {
    return {
      startY: Math.max(minY, host.viewYear - buf),
      endY: Math.min(maxY, host.viewYear + buf),
    };
  }
  return {
    startY: Math.max(
      minY,
      Math.min(host._infiniteStartYear, host.viewYear - buf),
    ),
    endY: Math.min(maxY, Math.max(host._infiniteEndYear, host.viewYear + buf)),
  };
}

/** Renders the start or end marker of a bounded year list, or nothing. */
export function renderEndMarker(
  kind: 'start' | 'end',
  startY: number,
  endY: number,
  point: { year: number } | null,
): WarMonthYearPickerTemplateResult | typeof nothing {
  if (!point) return nothing;
  if (kind === 'start' && startY > point.year) return nothing;
  if (kind === 'end' && endY < point.year) return nothing;
  return html`<div class="myp-end-marker" data-end-marker=${kind}>
    ${kind === 'start' ? 'Start' : 'End'} of range (${point.year})
  </div>`;
}
