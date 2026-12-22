/** Overlay and secondary axis rendering of `war-bar-chart`. */
import { nothing, svg } from 'lit';
import type {
  ComboController,
  ComboFrame,
  WarBarChartCombo,
  WarBarChartOverlay,
} from './bar-chart-combo.js';
import {
  computeZero,
  computeAt,
  computeDomain,
} from './bar-chart-combo-math.js';

type Point = number[];
type Mapper = (value: number) => number;

/** Creates the secondary value domain and its scale. */
function createSecondaryScale(
  c: ComboController,
  combo: WarBarChartCombo,
  frame: ComboFrame,
): { domain: [number, number]; secondary: Mapper } {
  const { rows, totals, horizontal, plot, scale } = frame;
  const second = c.all(combo, rows, totals, 'secondary');
  let domain = computeDomain(Math.min(0, ...second), Math.max(0, ...second));
  domain = [
    combo.secondary?.min ?? domain[0],
    combo.secondary?.max ?? domain[1],
  ];
  if (combo.secondary?.alignZero) {
    const zero = scale(0);
    domain = computeZero(
      domain,
      horizontal
        ? (zero - plot.x) / (plot.width || 1)
        : (plot.y + plot.height - zero) / (plot.height || 1),
    );
  }
  const secondary = (v: number) => {
    const share = (v - domain[0]) / (domain[1] - domain[0] || 1);
    return horizontal
      ? plot.x + share * plot.width
      : plot.y + plot.height - share * plot.height;
  };
  return { domain, secondary };
}

/** Renders a line overlay with its points. */
function renderLineOverlay(top: (Point | undefined)[], color: string) {
  const path = top
    .map((p, i) => (p ? `${i && top[i - 1] ? 'L' : 'M'}${p.join(',')}` : ''))
    .join('');
  return svg`<path class="overlay-line" part="overlay" d=${path} style="stroke:${color}"></path>
    ${top.map((p) =>
      p
        ? svg`<circle class="overlay-point" part="overlay" cx=${p[0]} cy=${p[1]} r="3" style="fill:${color}"></circle>`
        : nothing,
    )}`;
}

/** Renders an area overlay between its top and base. */
function renderAreaOverlay(
  overlay: WarBarChartOverlay,
  top: (Point | undefined)[],
  base: unknown[],
  color: string,
) {
  const present = top.map((_, i) => i).filter((i) => top[i]);
  return svg`<path class="overlay-area" part="overlay"
    d="M${present.map((i) => top[i]!.join(',')).join('L')}L${base.join('L')}Z"
    style="fill:${color};stroke:${color};fill-opacity:${overlay.fillOpacity ?? 0.3}"></path>`;
}

/** Renders one marker or point of a scatter overlay. */
function renderPointOverlay(
  overlay: WarBarChartOverlay,
  [x, y]: [number, number],
  band: number,
  horizontal: boolean,
  color: string,
) {
  if (overlay.type === 'marker') {
    const half = (band * (overlay.widthRatio ?? 0.8)) / 2;
    return svg`<line class="overlay-marker" part="overlay"
      x1=${horizontal ? x : x - half} x2=${horizontal ? x : x + half}
      y1=${horizontal ? y - half : y} y2=${horizontal ? y + half : y}
      style="stroke:${color}"></line>`;
  }
  const r = overlay.size ?? 4;
  return overlay.shape === 'square' || overlay.shape === 'diamond'
    ? svg`<rect class="overlay-point" part="overlay" x=${x - r} y=${y - r}
        width=${r * 2} height=${r * 2} style="fill:${color}"
        transform=${overlay.shape === 'diamond' ? `rotate(45 ${x} ${y})` : ''}></rect>`
    : svg`<circle class="overlay-point" part="overlay" cx=${x} cy=${y} r=${r} style="fill:${color}"></circle>`;
}

/** Renders one overlay series. */
function renderOverlay(
  c: ComboController,
  combo: WarBarChartCombo,
  frame: ComboFrame,
  secondary: Mapper,
  overlay: WarBarChartOverlay,
) {
  const { rows, totals, horizontal, band, bandStart, scale } = frame;
  // A percent stack has no meaningful total line.
  if (frame.percent && overlay.source === 'stackTotal') return nothing;
  const map = overlay.axis === 'secondary' ? secondary : scale;
  const color = c.color(combo, overlay);
  const centre = (i: number) => bandStart(i) + band / 2;
  const point = (along: number, value: number): Point =>
    horizontal ? [value, along] : [along, value];
  const at = (i: number, key?: string) => {
    const [v] = c.values(overlay, rows[i]!, totals[i]!, key);
    return v === undefined ? undefined : point(centre(i), map(v));
  };
  if (overlay.type === 'line' || overlay.type === 'area') {
    const top = rows.map((_, i) => at(i));
    if (overlay.type === 'line') return renderLineOverlay(top, color);
    const base = top
      .map((_, i) => i)
      .filter((i) => top[i])
      .map(
        (i) =>
          (overlay.lowKey && at(i, overlay.lowKey)) ?? point(centre(i), map(0)),
      )
      .reverse();
    return renderAreaOverlay(overlay, top, base, color);
  }
  return rows.map((row, i) =>
    c.values(overlay, row, totals[i]!).map((value, n) => {
      const spread =
        computeAt(overlay.seed ?? 1, i, n) *
        Math.min(1, overlay.jitter ?? 0) *
        band;
      const spot = point(centre(i) + spread, map(value)) as [number, number];
      return renderPointOverlay(overlay, spot, band, horizontal, color);
    }),
  );
}

/** Renders the secondary axis ticks and title. */
function renderSecondaryAxis(
  c: ComboController,
  combo: WarBarChartCombo,
  frame: ComboFrame,
  domain: [number, number],
  secondary: Mapper,
) {
  const { horizontal, plot } = frame;
  const axis = combo.secondary;
  const tied = combo.series.find((s) => s.label === axis?.colorOf);
  const style = tied ? `fill:${c.color(combo, tied)}` : '';
  const [from, to] = computeDomain(domain[0], domain[1]);
  const gap = (to - from) / 4;
  // Counted from zero so an aligned zero is always labelled.
  const steps = Array.from(
    { length: 13 },
    (_, i) => (Math.ceil(domain[0] / gap - 1e-9) + i) * gap,
  ).filter((v) => v <= domain[1] + 1e-9);
  return svg`<g class="secondary-axis">${steps.map((v) => {
    const text = axis?.format?.(v) ?? frame.format(v);
    return horizontal
      ? svg`<text class="value-tick" part="tick" x=${secondary(v)} y=${plot.y - 4}
          text-anchor="middle" style=${style}>${text}</text>`
      : svg`<text class="value-tick" part="tick" x=${plot.x + plot.width + 6} y=${secondary(v)}
          dominant-baseline="middle" style=${style}>${text}</text>`;
  })}${
    axis?.title && !horizontal
      ? svg`<text class="axis-title" text-anchor="end" x=${plot.x + plot.width + 40} y=${plot.y - 8}>${axis.title}</text>`
      : nothing
  }</g>`;
}

/** Renders the overlays of a layer and the secondary axis. */
export function renderCombo(
  c: ComboController,
  combo: WarBarChartCombo,
  frame: ComboFrame,
  layer: 'below' | 'above',
) {
  const { domain, secondary } = createSecondaryScale(c, combo, frame);
  const drawn = c
    .visible(combo)
    .filter((o) => (o.layer ?? 'above') === layer)
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
  return svg`<g class="overlays" aria-hidden="true">${drawn.map((o) => renderOverlay(c, combo, frame, secondary, o))}</g>
    ${
      layer === 'above' && c.hasSecondary(combo)
        ? renderSecondaryAxis(c, combo, frame, domain, secondary)
        : nothing
    }`;
}
