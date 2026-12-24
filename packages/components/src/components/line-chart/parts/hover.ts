import { type TemplateResult, html, nothing, svg } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { Domain, ResolvedSeries } from '../line-chart-core-types.js';
import type { LineScene } from '../line-chart-scene.js';
import { getValueText } from '../line-chart-label-text.js';
import { applyTooltipStyles } from './tooltip-styles.js';

export { handleClick, handleKey, handleMove } from './pointer-handlers.js';

/** Render tooltip for the line chart. */
export function renderTooltip(
  chart: LineChartHost,
  index: number,
  domain: Domain,
  x: number,
  width: number,
): TemplateResult {
  applyTooltipStyles(chart.shadowRoot);
  const cat = chart.resolved.categories[index] ?? '';
  const first = chart.resolved.series.find(
    (s) => s.points[index]?.datum !== undefined,
  )?.points[index];
  let header = cat;
  const xf = chart.tooltip?.xFormatter;
  if (xf) {
    try {
      header = String(xf(cat, first));
    } catch {
      /* keep the category */
    }
  }
  const flip = x > width / 2;
  const style = flip
    ? `right:${width - x + 12}px;top:12px`
    : `left:${x + 12}px;top:12px`;
  return html`<div
    class="tooltip"
    part="tooltip"
    style=${style}
    data-index=${index}
  >
    <b>${header}</b>
    ${chart.resolved.series
      .filter((s) => s.visible)
      .map(
        (s) =>
          html`<div class="row" data-series=${s.id}>
            <span class="name"
              ><i class="dot" style="background:${s.color}"></i>${s.name}</span
            >
            <span class="value"
              >${getValueText(chart, s.points[index], s, domain)}</span
            >
          </div>`,
      )}
  </div>`;
}

/** Render hover for the line chart. */
export function renderHover(
  chart: LineChartHost,
  s: ResolvedSeries,
  x: number,
  y: number,
  index: number,
): TemplateResult {
  const h = s.markers.hover ?? {};
  const r = (h.size ?? 10) / 2;
  const focus = chart.keySeries === s.id;
  return svg`${h.halo ? svg`<circle class="halo" cx=${x} cy=${y} r=${r + h.halo} fill=${h.fill ?? s.color} opacity="0.25"></circle>` : nothing}<circle class="marker active-marker ${focus ? 'focus-marker' : ''}" data-series=${s.id} data-index=${index} cx=${x} cy=${y} r=${r} fill=${h.fill ?? s.color} stroke=${h.stroke ?? nothing} stroke-width=${h.strokeWidth ?? nothing}></circle>`;
}

/** Crosshair and hover dots of the active category. */
export function renderActiveMarks(
  scene: LineScene,
  activeIdx: number | undefined,
) {
  if (activeIdx === undefined) return nothing;
  const { chart, visible, top, ph, xAt, yAt, yAt2, tops } = scene;
  applyTooltipStyles(chart.shadowRoot);
  return svg`<g class="active" aria-hidden="true"><line class="crosshair" visibility=${chart.crosshair?.enabled === false ? 'hidden' : nothing} x1=${xAt(activeIdx)} x2=${xAt(activeIdx)} y1=${top} y2=${top + ph}></line>
          ${visible.map((s) => {
            const p = s.points[activeIdx];
            const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
            return p && p.value !== null && !dom.isGap?.(p.value)
              ? renderHover(
                  chart,
                  s,
                  xAt(activeIdx),
                  (s.axis === 'y2' ? yAt2 : yAt)(
                    tops.get(s.id)?.[activeIdx] ?? p.value,
                  ),
                  activeIdx,
                )
              : nothing;
          })}</g>`;
}

/** Live text for the line chart. */
export function getLiveText(
  chart: LineChartHost,
  index: number,
  domain: Domain,
): string {
  const values = chart.resolved.series
    .filter((s) => s.visible)
    .map((s) => `${s.name} ${getValueText(chart, s.points[index], s, domain)}`)
    .join(', ');
  return chart.localize.message('lineChartPoint', {
    category: chart.resolved.categories[index] ?? '',
    values,
  });
}
