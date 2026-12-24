import { type LineChartHost } from './line-chart-host.js';
import { getDomain } from './line-chart-point-data.js';
import { applyRetry } from './line-chart-source.js';

import type { Domain } from './line-chart-core-types.js';
import type { WarLineChartGrid } from './line-chart-types.js';
import { html, nothing, svg, type TemplateResult } from 'lit';

/** Grid lines for the line chart. */
export function renderGridLines(
  chart: LineChartHost,
  kind: 'x' | 'y',
  positions: number[],
  grid: WarLineChartGrid,
  p: { left: number; top: number; width: number; height: number },
): TemplateResult {
  const snap = (v: number) => Math.round(v - 0.5) + 0.5;
  const w = grid.width ?? 1;
  return svg`<g class="grid ${grid.layer === 'above' ? 'grid-above' : ''}" aria-hidden="true" data-grid=${kind}>
      ${positions.map((pos) => {
        const v = w % 2 ? snap(pos) : Math.round(pos);
        return kind === 'y'
          ? svg`<line class="grid-line" x1=${p.left} x2=${p.left + p.width} y1=${v} y2=${v} stroke=${grid.color ?? nothing} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`
          : svg`<line class="grid-line" y1=${p.top} y2=${p.top + p.height} x1=${v} x2=${v} stroke=${grid.color ?? nothing} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`;
      })}
    </g>`;
}

/** Maps a value of one axis to its y position. */
export function createValueScale(
  domain: Domain,
  top: number,
  height: number,
): (value: number) => number {
  const map = domain.map ?? ((v: number) => v);
  const low = map(domain.min);
  const high = map(domain.max);
  const span = high - low;
  return (input) => {
    const value = domain.clamp
      ? Math.min(domain.max, Math.max(domain.min, input))
      : input;
    const share = domain.reverse ? map(value) - low : high - map(value);
    return top + (share / span) * height;
  };
}

/** The margin a label `reach` long needs beside a plot that may take `room` pixels. */
function getTurnedRoom(
  chart: LineChartHost,
  reach: number,
  room: number,
): number {
  const count = Math.max(1, chart.resolved.categories.length);
  // How much of the plot already lies beyond the outer label.
  const share = chart.xAxis?.placement === 'edge' ? 0 : 1 / (2 * count);
  const margin = share < 1 ? (reach - share * room) / (1 - share) : 0;
  // Some plot always stays.
  return Math.min(Math.ceil(margin), Math.max(0, room - 40));
}

/** Measures the plot box inside the chart from the label sizes and the axes, and stores it on the chart. */
export function resolvePlotBox(
  chart: LineChartHost,
  size: { W: number; H: number; yLen: number; xLen: number; rot: number },
  room?: { left: number; right: number; top: number; bottom: number },
): { left: number; top: number; pw: number; ph: number } {
  const { W, H, yLen, xLen, rot } = size;
  // `room` is what the axis titles and tick marks take.
  let left = Math.max(36, Math.ceil(yLen * 6.6) + 14) + (room?.left ?? 0);
  const isKept = chart.y2Axis?.keepWhenEmpty;
  let right =
    (chart.resolved.series.some((s) => (s.visible || isKept) && s.axis === 'y2')
      ? 52
      : 16) + (room?.right ?? 0);
  const top = 12 + (room?.top ?? 0);
  const rad = (Math.abs(rot) * Math.PI) / 180;
  const bottom =
    26 +
    (rot ? Math.ceil(xLen * 6.4 * Math.sin(rad)) : 0) +
    (room?.bottom ?? 0);
  // A turned label reaches past its tick; the margin on that side grows.
  const reach = xLen * 6.4 * Math.cos(rad);
  if (rot < 0) left = Math.max(left, getTurnedRoom(chart, reach, W - right));
  if (rot > 0) right = Math.max(right, getTurnedRoom(chart, reach, W - left));
  const pw = Math.max(10, W - left - right);
  const ph = Math.max(10, H - top - bottom);
  chart.plotBox = { left, top, width: pw, height: ph };
  return { left, top, pw, ph };
}

/** Render source state for the line chart. */
export function renderSourceState(
  chart: LineChartHost,
): TemplateResult | typeof nothing {
  const st = chart.sourceState;
  const status = chart.failedParts.size ? 'error' : st?.status;
  if (status !== 'loading' && status !== 'error') return nothing;
  return status === 'loading'
    ? html`<div part="status" class="status" role="status">
        ${chart.localize.message('lineChartLoading')}
      </div>`
    : html`<div part="status" class="status" role="alert">
        ${chart.localize.message('lineChartError')}
        <button type="button" class="retry" @click=${() => applyRetry(chart)}>
          ${chart.localize.message('lineChartRetry')}
        </button>
      </div>`;
}

/** Builds the domain of the second y axis (when a series uses it) and the function that maps a value to y on it. */
export function resolveSecondAxis(
  chart: LineChartHost,
  plot: { top: number; ph: number; yAt: (v: number) => number },
): {
  domain2: ReturnType<typeof getDomain> | undefined;
  yAt2: (v: number) => number;
} {
  const { top, ph, yAt } = plot;
  const isKept = chart.y2Axis?.keepWhenEmpty;
  const domain2 = chart.resolved.series.some(
    (s) => (s.visible || isKept) && s.axis === 'y2',
  )
    ? getDomain(chart, 'y2')
    : undefined;
  const yAt2 = domain2 ? createValueScale(domain2, top, ph) : yAt;
  return { domain2, yAt2 };
}
