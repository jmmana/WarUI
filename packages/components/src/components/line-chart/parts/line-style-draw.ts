/** Gap bridges, threshold sides, band keys and the flow pause of styled lines. */
import { html, nothing, svg, type TemplateResult } from 'lit';
import type { LineSide, ResolvedSeries, XY } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { dashArray, formatNumber } from '../line-chart-path-text.js';
import type { LineScene } from '../line-chart-scene.js';
import { lineStyleRules } from './line-style-css.js';

type Point = XY | null;

/** A straight join over a gap. */
type Bridge = [XY, XY];

/** The solid runs of a series and, when gaps are bridged in their own style, the joins. */
export function getStyledRuns(
  points: readonly Point[],
  s: ResolvedSeries,
): { runs: XY[][]; bridges: Bridge[] } {
  const { maxGap = Infinity, gapBridgeStyle } = s.stroke;
  const isBridging = s.missing === 'connect';
  const runs: XY[][] = [];
  const bridges: Bridge[] = [];
  let run: XY[] = [];
  let gap = 0;
  for (const p of points) {
    if (!p) {
      gap++;
      continue;
    }
    const last = run[run.length - 1];
    if (gap && last) {
      const isJoined = isBridging && gap <= maxGap;
      if (isJoined && gapBridgeStyle) bridges.push([last, p]);
      if (!isJoined || gapBridgeStyle) {
        runs.push(run);
        run = [];
      }
    }
    gap = 0;
    run.push(p);
  }
  if (run.length) runs.push(run);
  return { runs, bridges };
}

/** The joins over gaps, and a dot for a point a hidden marker would leave invisible. */
export function renderGapParts(
  s: ResolvedSeries,
  styled: { runs: XY[][]; bridges: Bridge[] },
  width: number | undefined,
): unknown[] {
  const look = s.stroke.gapBridgeStyle;
  const joins = styled.bridges.map(
    ([a, b]) =>
      svg`<path class="line bridge" part="line" d=${`M${formatNumber(a.x)} ${formatNumber(a.y)}L${formatNumber(b.x)} ${formatNumber(b.y)}`} stroke=${look?.color ?? s.color} stroke-width=${look?.width ?? width ?? nothing} stroke-opacity=${look?.opacity ?? nothing} stroke-dasharray=${dashArray(look?.dash) || nothing}></path>`,
  );
  const hasMarkers = s.markers.visible && s.markers.mode !== 'never';
  const dots = hasMarkers
    ? []
    : styled.runs
        .filter((run) => run.length === 1)
        .map(
          (run) =>
            svg`<circle class="isolated" cx=${run[0]!.x} cy=${run[0]!.y} r=${Math.max(2, width ?? 2)} fill=${s.color}></circle>`,
        );
  return [...joins, ...dots];
}

/** The overrides of one side of a threshold. */
function getSide(side: string | LineSide): LineSide {
  return typeof side === 'string' ? {} : side;
}

/**
 * The line cut at the threshold value, when a side has its own width or dash;
 * undefined when one path with a two colour gradient is enough.
 */
export function renderThresholdSides(
  scene: LineScene,
  s: ResolvedSeries,
  d: string,
  cut: { id: string; y: number; width: number | undefined },
) {
  const t = s.stroke.threshold;
  if (!t) return undefined;
  const sides = [getSide(t.above), getSide(t.below)];
  // Forced colours take both colours away: the lower side is dashed instead.
  if (globalThis.matchMedia?.('(forced-colors: active)').matches)
    sides[1] = { dash: 'dashed', ...sides[1] };
  if (!sides.some((side) => side.width !== undefined || side.dash))
    return undefined;
  const { left, top, pw, ph } = scene;
  const y = Math.min(top + ph, Math.max(top, cut.y));
  const boxes = [
    [top - ph, y - top + ph],
    [y, top + ph - y + ph],
  ];
  // On a reversed axis the values above the threshold are drawn under it.
  const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
  if (dom.reverse) boxes.reverse();
  return sides.map((side, i) => {
    const id = `${cut.id}-${i}`;
    const color = side.color ?? s.color;
    const dash = dashArray(side.dash ?? s.stroke.dash);
    return svg`<clipPath id=${id}><rect x=${left - 8} y=${boxes[i]![0]!} width=${pw + 16} height=${boxes[i]![1]!}></rect></clipPath><path class="line" part="line" d=${d} stroke=${color} stroke-width=${side.width ?? cut.width ?? nothing} stroke-dasharray=${dash || nothing} clip-path=${`url(#${id})`} data-side=${i ? 'below' : 'above'}></path>`;
  });
}

/** The dashed reference line of `threshold.showLine`. */
export function renderThresholdLine(
  scene: LineScene,
  s: ResolvedSeries,
  y: number,
) {
  if (!s.stroke.threshold?.showLine) return nothing;
  const { left, pw } = scene;
  return svg`<line class="threshold-line" x1=${left} x2=${left + pw} y1=${y} y2=${y} stroke=${s.color}></line>`;
}

/** Threshold values as text, for the caption of the data table. */
export function getStyleSummary(chart: LineChartHost): string {
  return chart.resolved.series
    .filter((s) => s.visible && s.stroke.threshold)
    .map((s) =>
      chart.localize.message('lineChartThreshold', {
        series: s.name,
        value: s.stroke.threshold!.value,
      }),
    )
    .join(' ');
}

/** The colour scale of each `valueGradient` with `valueLegend`, from the same stops as its line. */
function renderValueKeys(chart: LineChartHost): TemplateResult[] {
  const format = new Intl.NumberFormat(
    chart.closest('[lang]')?.getAttribute('lang') || undefined,
  );
  return chart.resolved.series
    .filter(
      (s) =>
        s.visible && s.stroke.valueLegend && s.stroke.valueGradient?.length,
    )
    .map((s) => {
      const stops = [...s.stroke.valueGradient!].sort(
        (a, b) => a.value - b.value,
      );
      const low = stops[0]!.value;
      const span = stops[stops.length - 1]!.value - low || 1;
      const scale = stops
        .map((g) => `${g.color} ${((g.value - low) / span) * 100}%`)
        .join(',');
      return html`<li class="legend-scale" part="legend-scale">
        ${s.name}: ${format.format(low)}
        <span
          class="swatch swatch-scale"
          style="background:linear-gradient(to right,${scale})"
          aria-hidden="true"
        ></span>
        ${format.format(low + span)}
      </li>`;
    });
}

/** Legend entries of the labelled bands, and the colour scales of value gradients. */
export function renderBandKeys(chart: LineChartHost): TemplateResult[] {
  const bands = chart.resolved.series
    .filter((s) => s.visible)
    .flatMap((s) => s.stroke.bands ?? [])
    .filter((band) => band.label)
    .map(
      (band) =>
        html`<li class="legend-band" part="legend-band">
          <span
            class="swatch"
            style="background:${band.color}"
            aria-hidden="true"
          ></span
          >${band.label}
        </li>`,
    );
  return [...bands, ...renderValueKeys(chart)];
}

/** The button that stops and restarts flowing dashes (WCAG 2.2.2). */
export function renderFlowControl(chart: LineChartHost): TemplateResult {
  const isFlowing = chart.resolved.series.some(
    (s) => s.visible && s.stroke.flow && s.stroke.dash,
  );
  // The rules of the styled lines travel with the control, drawn or not.
  if (!isFlowing || !chart.animated) return lineStyleRules;
  const isPaused = chart.hasAttribute('data-flow-paused');
  return html`${lineStyleRules}<button
      type="button"
      class="flow-toggle"
      part="flow-toggle"
      @click=${() => {
        chart.toggleAttribute('data-flow-paused');
        chart.requestUpdate('linePart', 0);
      }}
    >
      ${chart.localize.message(
        isPaused ? 'lineChartResumeFlow' : 'lineChartPauseFlow',
      )}
    </button>`;
}
