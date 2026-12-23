import { hasFeatureFailed } from '../../base/feature-failure.js';
import { featureModule } from '../../base/features.js';
import type * as Renderer from './features/renderer.js';
import { html, nothing, svg } from 'lit';
import { shapePath, stats } from './sparkline-core.js';
import { SYMBOLS } from './sparkline-constants.js';
import {
  computeDescription,
  renderControls,
  renderEmptyState,
  renderLegend,
} from './sparkline-render-parts.js';
import type { SparklineHost } from './sparkline-host.js';

/** Computes usesCanvas for WarSparkline. */
export function usesCanvas(host: SparklineHost): boolean {
  const renderer = host.backend ?? host.renderer;
  return (
    renderer === 'canvas' ||
    (renderer === 'auto' && host.metrics.drawn > host.autoThreshold)
  );
}

/** Paints the canvas layer: nothing is drawn until the canvas code loads. */
export function renderCanvas(host: SparklineHost): void {
  featureModule<typeof Renderer>(host, 'renderer')?.paint(host);
}

/** Executes renderShapes for WarSparkline. */
export function renderShapes(host: SparklineHost) {
  return host.scene.shapes.map(
    (s) =>
      svg`<path part=${s.part} d=${s.d} fill=${s.fill ?? 'none'} stroke=${s.stroke ?? 'none'}
        style=${[
          s.width === undefined ? '' : `stroke-width:${s.width}px`,
          s.dash ? `stroke-dasharray:${s.dash}` : '',
        ]
          .filter(Boolean)
          .join(';')}
        data-index=${s.index ?? nothing}
        data-testid=${s.index === undefined ? nothing : `point-${s.index}`}
        ?data-active=${s.index !== undefined && s.index === host.activeIndex}></path>`,
  );
}

/** Executes renderActive for WarSparkline. */
export function renderActive(host: SparklineHost) {
  const index = host.activeIndex;
  if (index < 0) return nothing;
  return host.scene.positions.map((map) => {
    const at = map.get(index);
    if (!at) return nothing;
    const x = host.crosshair === 'x' || host.crosshair === 'both';
    const y = host.crosshair === 'y' || host.crosshair === 'both';
    return svg`${x ? svg`<path part="crosshair" d=${`M${at.x} 0V${host.boxHeight}`} stroke="var(--war-color-border)"></path>` : nothing}${
      y
        ? svg`<path part="crosshair" d=${`M0 ${at.y}H${host.boxWidth}`} stroke="var(--war-color-border)"></path>`
        : nothing
    }<path part="active-marker" d=${shapePath(host.markerShape, at.x, at.y, 3)}></path>`;
  });
}

/** Executes labelFor for WarSparkline. */
export function labelFor(host: SparklineHost, edge: 'start' | 'end') {
  const own = edge === 'start' ? host.startLabel : host.endLabel;
  if (!own && !host.showLabels) return nothing;
  const points = host.model[0]?.points ?? [];
  const point = edge === 'start' ? points[0] : points.at(-1);
  const full = own || host.formatValue(point?.y ?? null);
  const limit = host.labelMaxLength;
  const short =
    limit > 0 && full.length > limit
      ? `${full.slice(0, Math.max(1, limit - 1))}…`
      : full;
  return html`<span
    part="label"
    class="label ${host.labelWrap ? 'wrap' : ''}"
    dir=${host.labelDir || (host.autoDetectDir ? 'auto' : nothing)}
    title=${short === full ? nothing : full}
    >${short}</span
  >`;
}

/** Executes renderTrend for WarSparkline. */
export function renderTrend(host: SparklineHost) {
  if (!host.showTrend) return nothing;
  const info = stats(host.model[0]?.all ?? [], host.trendFrom);
  if (!info) return nothing;
  const direction = host.trendDirection(info.delta);
  const set = host.trendSymbols ?? SYMBOLS[host.symbolSet] ?? SYMBOLS.arrows;
  let symbol = set[direction === 'up' ? 0 : direction === 'down' ? 1 : 2];
  if (host.direction === 'rtl')
    symbol = symbol.replace(/[▶↗↘→]/, (c) =>
      c === '▶' ? '◀' : c === '↗' ? '↖' : c === '↘' ? '↙' : '←',
    );
  const sign = info.delta > 0 ? '+' : '';
  return html`<span
    part="trend"
    data-trend=${direction}
    style="color:${host.trendColor(info.delta)}"
    ><span aria-hidden="true"
      >${host.trendDisplay === 'delta' ? '' : symbol}</span
    >
    <bdi
      >${
        host.trendDisplay === 'arrow'
          ? ''
          : `${sign}${host.formatValue(info.delta)}`
      }</bdi
    ><span class="sr">${host.text[direction]}</span></span
  >`;
}

/** Renders the SVG layer (shapes and active marker) and the canvas layer when the canvas renderer is on. */
function renderPlotGraphic(host: SparklineHost, canvas: boolean) {
  return html`
        <svg
          viewBox="0 0 ${host.boxWidth} ${host.boxHeight}"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <g part="data">${canvas ? nothing : host.renderShapes()}</g>
          <g>${host.renderActive()}</g>
        </svg>
        ${
          canvas
            ? html`<canvas aria-hidden="true"></canvas
                ><span class="probe" hidden></span>`
            : nothing
        }
  `;
}

/** Renders the chart with its accessible name, description and states. */
export function render(host: SparklineHost) {
  const text = host.text;
  const problem = host.visible ? host.problem() : '';
  const name = host.label || text.sparkline;
  const description = computeDescription(host, problem);
  const canvas = host.usesCanvas && !hasFeatureFailed(host, 'renderer');
  return html`
    <div class="row">
      <slot name="start"></slot>
      ${host.labelFor('start')}
      <div
        part="plot"
        role=${host.decorative ? 'presentation' : 'img'}
        aria-hidden=${host.decorative ? 'true' : nothing}
        aria-label=${host.decorative ? nothing : name}
        aria-describedby=${
          host.decorative || !description ? nothing : `${host.uid}-d`
        }
        ?hidden=${host.tableView && !hasFeatureFailed(host, 'table')}
        data-war-state=${problem || 'ready'}
        @pointermove=${host.onMove}
        @pointerdown=${host.onDown}
        @pointerup=${host.onUp}
        @pointercancel=${host.onUp}
        @pointerleave=${(event: PointerEvent) => {
          if (event.pointerType !== 'touch') host.leave('pointer');
        }}
        @click=${host.onClick}
      >
        ${renderPlotGraphic(host, canvas)}
        ${renderEmptyState(host, problem)}
      </div>
      ${host.tableView ? host.renderFeature('table') : nothing}
      ${host.labelFor('end')} ${host.renderTrend()}
      <slot name="end"></slot>
    </div>
    ${renderLegend(host)}
    ${renderControls(host)}
    <span class="sr" id="${host.uid}-d">${description}</span>
    <span class="sr" aria-live="polite" part="announcer"
      >${host.announcement}</span
    >
    ${host.renderFeature('tooltip')}
  `;
}

export { renderCanvas as paint };
