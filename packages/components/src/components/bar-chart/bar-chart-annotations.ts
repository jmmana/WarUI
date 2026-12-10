/** Draws grid lines, reference lines, bands, statistics and annotations. */
import { nothing, svg } from 'lit';
import type {
  WarBarChartAnchor,
  WarBarChartAnnotation,
  WarBarChartAnnotationOptions,
  WarBarChartBand,
  WarBarChartGridLines,
  WarBarChartLineStyle,
  WarBarChartReferenceLine,
  WarBarChartSeverity,
  WarBarChartStatBand,
  WarBarChartStatLine,
  WarBarChartValueAxisRef,
} from './bar-chart-annotation-types.js';
import type { BarShape } from './bar-chart-layout.js';
import { deviation, mean, percentile } from './bar-chart-stats.js';

export interface Geometry {
  plot: { x: number; y: number; width: number; height: number };
  horizontal: boolean;
  scale: (value: number) => number;
  low: number;
  high: number;
  ticks: number[];
  /** Axes of `valueAxes` that series are bound to. */
  axes?: {
    id: string;
    scale: (value: number) => number;
    low: number;
    high: number;
  }[];
  band: number;
  bandStart: (category: number) => number;
  categories: string[];
  shapes: BarShape[];
  /** Values per category and series, including missing ones. */
  rows: (number | null)[][];
  seriesNames: string[];
  seriesColors: string[];
  stacked: boolean;
}

export const severityColors: Record<WarBarChartSeverity, string> = {
  info: 'var(--war-color-info)',
  warning: 'var(--war-color-warning)',
  critical: 'var(--war-color-danger)',
};

export function dashOf(dash: string | undefined): string {
  if (!dash || dash === 'solid') return '';
  return dash === 'dashed' ? '6 4' : dash === 'dotted' ? '1 3' : dash;
}

const styleOf = (line: WarBarChartLineStyle | undefined, color = '') =>
  [
    line?.color || color ? `stroke:${line?.color ?? color}` : '',
    line?.width === undefined ? '' : `stroke-width:${line.width}`,
    dashOf(line?.dash) ? `stroke-dasharray:${dashOf(line?.dash)}` : '',
  ]
    .filter(Boolean)
    .join(';');

/** A line across the plot at a pixel position of the value axis. */
function across(g: Geometry, at: number, name: string, style = '') {
  const { plot } = g;
  return svg`<line class=${name} style=${style}
    x1=${g.horizontal ? at : plot.x} x2=${g.horizontal ? at : plot.x + plot.width}
    y1=${g.horizontal ? plot.y : at} y2=${g.horizontal ? plot.y + plot.height : at}></line>`;
}

/** Positions of the minor lines, dropped when closer than `minSpacing`. */
export function minorValues(
  ticks: number[],
  count: number,
  scale: (v: number) => number,
  minSpacing = 4,
): number[] {
  return ticks.slice(1).flatMap((tick, i) => {
    const from = ticks[i]!;
    const step = (tick - from) / count;
    if (Math.abs(scale(from + step) - scale(from)) < minSpacing) return [];
    return Array.from({ length: count - 1 }, (_, m) => from + step * (m + 1));
  });
}

export function renderGrid(g: Geometry, options: WarBarChartGridLines) {
  const { plot, horizontal } = g;
  const major = options.value?.major;
  const minor = options.value?.minor;
  const category = options.category;
  const stripes = category?.stripes;
  const count = g.categories.length;
  const marks = category?.visible
    ? Array.from(
        { length: category.position === 'center' ? count : count + 1 },
        (_, i) =>
          g.bandStart(0) +
          g.band * (category.position === 'center' ? i + 0.5 : i),
      )
    : [];
  return svg`<g class="grid-layer" aria-hidden="true">
    ${
      stripes
        ? g.categories.map((_, i) =>
            i % 2
              ? nothing
              : svg`<rect class="stripe"
                  style=${typeof stripes === 'object' && stripes.fill ? `fill:${stripes.fill}` : ''}
                  x=${horizontal ? plot.x : g.bandStart(i)} y=${horizontal ? g.bandStart(i) : plot.y}
                  width=${horizontal ? plot.width : g.band} height=${horizontal ? g.band : plot.height}></rect>`,
          )
        : nothing
    }
    ${
      minor?.visible
        ? minorValues(g.ticks, minor.count ?? 5, g.scale, minor.minSpacing).map(
            (v) =>
              across(g, g.scale(v), 'grid-line minor-grid', styleOf(minor)),
          )
        : nothing
    }
    ${
      major?.visible
        ? g.ticks.map((v) =>
            across(g, g.scale(v), 'grid-line major-grid', styleOf(major)),
          )
        : nothing
    }
    ${marks.map(
      (
        at,
      ) => svg`<line class="grid-line category-grid" style=${styleOf(category)}
        x1=${horizontal ? plot.x : at} x2=${horizontal ? plot.x + plot.width : at}
        y1=${horizontal ? at : plot.y} y2=${horizontal ? at : plot.y + plot.height}></line>`,
    )}
    ${
      options.zeroLine?.visible && g.low <= 0 && g.high >= 0
        ? across(g, g.scale(0), 'axis zero-line', styleOf(options.zeroLine))
        : nothing
    }
  </g>`;
}

/** Scale and domain of the primary axis or of an entry of `valueAxes`. */
export function axisOf(
  g: Geometry,
  axes: WarBarChartValueAxisRef[],
  id: string | undefined,
) {
  const axis = axes.find((a) => a.id === id);
  const bound = g.axes?.find((a) => a.id === id);
  if (bound) return { scale: bound.scale, low: bound.low, high: bound.high };
  if (!axis || axis.min === undefined || axis.max === undefined)
    return { scale: g.scale, low: g.low, high: g.high };
  const { plot, horizontal } = g;
  const [min, max] = [axis.min, axis.max];
  const span = max - min || 1;
  return {
    low: min,
    high: max,
    scale: (v: number) => {
      const share = (v - min) / span;
      return horizontal
        ? plot.x + share * plot.width
        : plot.y + plot.height * (1 - share);
    },
  };
}

export interface Handlers {
  down: (kind: 'line' | 'annotation', id: string, event: PointerEvent) => void;
  act: (
    kind: 'line' | 'annotation' | 'band',
    id: string,
    type: 'click' | 'hover',
  ) => void;
  edit: (id: string) => void;
  /** Keyboard handle of editable thresholds. */
  editable?: (id: string) => boolean;
  key?: (id: string, event: KeyboardEvent) => void;
}

export function renderBands(
  g: Geometry,
  bands: WarBarChartBand[],
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  const { plot, horizontal } = g;
  return bands.map((band) => {
    let x = plot.x;
    let y = plot.y;
    let width = plot.width;
    let height = plot.height;
    let off = '';
    if (band.axis === 'category') {
      const first = g.categories.indexOf(band.fromCategory ?? '');
      const last = g.categories.indexOf(
        band.toCategory ?? band.fromCategory ?? '',
      );
      if (first < 0 || last < 0) return nothing;
      const start = Math.min(g.bandStart(first), g.bandStart(last));
      const size = Math.abs(g.bandStart(last) - g.bandStart(first)) + g.band;
      if (horizontal) [y, height] = [start, size];
      else [x, width] = [start, size];
    } else {
      const axis = axisOf(g, axes, band.axisId);
      const from = band.from ?? axis.low;
      const to = band.to ?? axis.high;
      if (Math.min(from, to) > axis.high) off = '▲';
      if (Math.max(from, to) < axis.low) off = '▼';
      const clamp = (v: number) =>
        axis.scale(Math.min(axis.high, Math.max(axis.low, v)));
      const start = Math.min(clamp(from), clamp(to));
      const size = Math.abs(clamp(to) - clamp(from));
      if (horizontal) [x, width] = [start, size];
      else [y, height] = [start, size];
    }
    if (off)
      return band.offscreenIndicator === false
        ? nothing
        : svg`<text class="offscreen" data-ref=${band.id}
            x=${plot.x + plot.width - 4} y=${off === '▲' ? plot.y + 12 : plot.y + plot.height - 4}
            text-anchor="end">${off} ${band.label ?? band.id}</text>`;
    return svg`<g class="band-group" data-ref=${band.id}
      @click=${() => handlers.act('band', band.id, 'click')}>
      <rect class="value-band" x=${x} y=${y} width=${width} height=${height}
        style="fill:${band.fill ?? 'var(--war-color-info)'};fill-opacity:${band.opacity ?? 0.15}">
        ${band.tooltip ? svg`<title>${band.tooltip}</title>` : nothing}
      </rect>
      ${
        band.label
          ? svg`<text class="annotation-text" x=${x + 4} y=${y + 12}>${band.label}</text>`
          : nothing
      }
    </g>`;
  });
}

export function renderReferenceLines(
  g: Geometry,
  lines: WarBarChartReferenceLine[],
  axes: WarBarChartValueAxisRef[],
  handlers: Handlers,
) {
  const { plot, horizontal } = g;
  return [...lines]
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
    .map((line) => {
      const axis = axisOf(g, axes, line.axisId);
      const text = line.label?.text ?? '';
      const color =
        severityColors[line.severity!] ?? 'var(--war-color-on-surface)';
      if (line.value > axis.high || line.value < axis.low) {
        if (line.offscreenIndicator === false) return nothing;
        const up = line.value > axis.high;
        return svg`<text class="offscreen" data-ref=${line.id} style="fill:${color}"
          x=${plot.x + plot.width - 4} y=${up ? plot.y + 12 : plot.y + plot.height - 4}
          text-anchor="end">${up ? '▲' : '▼'} ${text || line.id} ${line.value}</text>`;
      }
      const at = axis.scale(line.value);
      const where = line.label?.position ?? 'end';
      const share = where === 'start' ? 0 : where === 'center' ? 0.5 : 1;
      const anchor =
        where === 'start' ? 'start' : where === 'center' ? 'middle' : 'end';
      const editable = handlers.editable?.(line.id) ?? false;
      return svg`<g class="reference ${line.draggable || editable ? 'draggable' : ''}" data-ref=${line.id}
        role=${editable ? 'slider' : nothing}
        tabindex=${editable ? '0' : nothing}
        aria-label=${editable ? text || line.id : nothing}
        aria-valuemin=${editable ? axis.low : nothing}
        aria-valuemax=${editable ? axis.high : nothing}
        aria-valuenow=${editable ? line.value : nothing}
        @keydown=${editable ? (e: KeyboardEvent) => handlers.key?.(line.id, e) : nothing}
        data-severity=${line.severity ?? nothing}
        @pointerdown=${(e: PointerEvent) => handlers.down('line', line.id, e)}
        @pointerenter=${() => handlers.act('line', line.id, 'hover')}
        @click=${() => handlers.act('line', line.id, 'click')}>
        ${line.tooltip ? svg`<title>${line.tooltip}</title>` : nothing}
        ${across(g, at, 'reference-line', `stroke:${color};stroke-width:1.5;${styleOf(line.style)}`)}
        ${across(g, at, 'reference-hit')}
        ${
          text
            ? svg`<text class="annotation-text"
                x=${horizontal ? at + 4 : plot.x + plot.width * share}
                y=${horizontal ? plot.y + 12 + (plot.height - 16) * share : at - 4}
                text-anchor=${horizontal ? 'start' : anchor}>${text}</text>`
            : nothing
        }
      </g>`;
    });
}

export interface Statistic {
  type: string;
  series: number | undefined;
  value: number;
  label: string;
}

/** Computes every statistic line, per series or on stack totals if asked. */
export function statistics(g: Geometry, lines: WarBarChartStatLine[]) {
  const result: Statistic[] = [];
  for (const line of lines) {
    const read = (values: (number | null)[]) =>
      values.flatMap((v) =>
        v === null ? (line.ignoreNulls === false ? [0] : []) : [v],
      );
    const wanted = line.series ? g.seriesNames.indexOf(line.series) : -1;
    const columns = g.seriesNames.map((_, i) => i);
    const groups: [number | undefined, number[]][] =
      line.scope === 'stack'
        ? [
            [
              undefined,
              g.rows.map((r) => r.reduce<number>((s, v) => s + (v ?? 0), 0)),
            ],
          ]
        : line.scope === 'series'
          ? columns.map((i) => [i, read(g.rows.map((r) => r[i] ?? null))])
          : wanted >= 0
            ? [[wanted, read(g.rows.map((r) => r[wanted] ?? null))]]
            : [[undefined, read(g.rows.flat())]];
    for (const [series, values] of groups) {
      if (!values.length) continue;
      const value =
        line.type === 'mean'
          ? mean(values)
          : percentile(
              values,
              line.type === 'median' ? 50 : (line.p ?? 90),
              line.interpolation,
            );
      const name =
        line.label ??
        (line.type === 'percentile' ? `P${line.p ?? 90}` : line.type);
      result.push({
        type: line.type,
        series,
        value,
        label:
          line.scope === 'series' ? `${name} ${g.seriesNames[series!]}` : name,
      });
    }
  }
  return result;
}

export function renderStatLines(
  g: Geometry,
  stats: Statistic[],
  lines: WarBarChartStatLine[],
  format: (v: number) => string,
) {
  const inherit = lines.some((l) => l.inheritSeriesColor);
  return stats.map((stat) => {
    const color =
      inherit && stat.series !== undefined
        ? g.seriesColors[stat.series]!
        : 'var(--war-color-on-surface)';
    const at = g.scale(stat.value);
    return svg`<g class="stat" data-stat=${stat.type}>
      ${across(g, at, 'stat-line', `stroke:${color}`)}
      <text class="annotation-text" x=${g.horizontal ? at + 4 : g.plot.x + 4}
        y=${g.horizontal ? g.plot.y + 12 : at - 4}>${stat.label}: ${format(stat.value)}</text>
    </g>`;
  });
}

/** Limits of the standard deviation band over every value. */
export function deviationRange(g: Geometry, band: WarBarChartStatBand) {
  const values = g.rows.flat().filter((v): v is number => v !== null);
  const spread = (band.k ?? 1) * deviation(values, band.population ?? true);
  return { from: mean(values) - spread, to: mean(values) + spread };
}

/** Pixel point of an anchor, or undefined when its category is gone. */
export function anchorPoint(
  g: Geometry,
  anchor: WarBarChartAnchor = {},
): { x: number; y: number } | undefined {
  const { plot, horizontal } = g;
  if (anchor.mode === 'pixel' || anchor.mode === 'relative') {
    const relative = anchor.mode === 'relative';
    const dx = (anchor.x ?? 0) * (relative ? plot.width : 1);
    const dy = (anchor.y ?? 0) * (relative ? plot.height : 1);
    const origin = anchor.origin ?? 'top-left';
    return {
      x: origin.endsWith('right') ? plot.x + plot.width - dx : plot.x + dx,
      y: origin.startsWith('bottom') ? plot.y + plot.height - dy : plot.y + dy,
    };
  }
  const category = g.categories.indexOf(anchor.category ?? '');
  if (category < 0) return undefined;
  const series = g.seriesNames.indexOf(anchor.seriesId ?? '');
  const bar = g.shapes.find(
    (s) => s.category === category && s.series === series,
  );
  const value = anchor.value ?? bar?.value ?? g.rows[category]?.[0] ?? 0;
  const along = bar
    ? horizontal
      ? bar.y + bar.height / 2
      : bar.x + bar.width / 2
    : g.bandStart(category) + g.band / 2;
  return horizontal
    ? { x: g.scale(value), y: along }
    : { x: along, y: g.scale(value) };
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const overlaps = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.width + gap &&
  b.x < a.x + a.width + gap &&
  a.y < b.y + b.height + gap &&
  b.y < a.y + a.height + gap;

/** Moves each box up until it is clear of the earlier ones and the bars. */
export function avoidCollisions(
  boxes: Box[],
  obstacles: Box[],
  gap = 4,
): Box[] {
  const placed: Box[] = [];
  for (const box of boxes) {
    const next = { ...box };
    for (let tries = 0; tries < 50; tries++) {
      const hit = [...placed, ...obstacles].find((b) => overlaps(next, b, gap));
      if (!hit) break;
      next.y = hit.y - next.height - gap;
    }
    next.y = Math.max(0, next.y);
    placed.push(next);
  }
  return placed;
}

export function renderAnnotations(
  g: Geometry,
  annotations: WarBarChartAnnotation[],
  options: WarBarChartAnnotationOptions,
  handlers: Handlers,
) {
  const collision = options.collision ?? {};
  const callouts = annotations.filter((a) => a.type === 'callout');
  const wanted = callouts.map((a) => {
    const at = anchorPoint(g, a.anchor) ?? { x: -999, y: -999 };
    const width = (a.text?.length ?? 0) * 7 + 10;
    return {
      x: at.x + (a.offset?.x ?? 0) - width / 2,
      y: at.y + (a.offset?.y ?? -30) - 9,
      width,
      height: 18,
    };
  });
  const boxes =
    collision.strategy === 'none'
      ? wanted
      : avoidCollisions(
          wanted,
          collision.avoidBars ? g.shapes : [],
          collision.padding,
        );
  // Higher callouts first, so their leaders pass behind the lower boxes.
  const height = (note: WarBarChartAnnotation) =>
    boxes[callouts.indexOf(note)]?.y ?? Infinity;
  return [...annotations]
    .sort((a, b) => height(a) - height(b))
    .map((note) => {
      const stroke = note.stroke ?? 'var(--war-color-on-surface)';
      const fill = note.fill ?? 'none';
      let body: unknown = nothing;
      if (note.type === 'text' || note.type === 'callout') {
        const at = anchorPoint(g, note.anchor);
        if (!at) return nothing;
        if (note.type === 'text')
          body = svg`<text class="annotation-text" text-anchor="middle"
          x=${at.x + (note.offset?.x ?? 0)} y=${at.y + (note.offset?.y ?? -6)}
          style=${note.fill ? `fill:${note.fill}` : ''}>${note.text}</text>`;
        else {
          const box = boxes[callouts.indexOf(note)]!;
          body = svg`${
            note.leader === false
              ? nothing
              : svg`<line class="leader" style="stroke:${stroke}" x1=${at.x} y1=${at.y}
                x2=${box.x + box.width / 2} y2=${box.y + box.height}></line>`
          }<rect class="callout-box" x=${box.x} y=${box.y} width=${box.width} height=${box.height}
          rx="3" style="stroke:${stroke}"></rect>
        <text class="annotation-text" text-anchor="middle" x=${box.x + box.width / 2}
          y=${box.y + 13}>${note.text}</text>`;
        }
      } else {
        const a = anchorPoint(g, note.start ?? note.anchor);
        const b = anchorPoint(g, note.end);
        if (!a || !b) return nothing;
        const style = `stroke:${stroke};fill:${fill}`;
        const x = Math.min(a.x, b.x);
        const y = Math.min(a.y, b.y);
        const width = Math.abs(a.x - b.x);
        const height = Math.abs(a.y - b.y);
        if (note.type === 'rect')
          body = svg`<rect class="shape" style=${style} x=${x} y=${y} width=${width} height=${height}></rect>`;
        else if (note.type === 'ellipse')
          body = svg`<ellipse class="shape" style=${style} cx=${x + width / 2} cy=${y + height / 2}
          rx=${width / 2} ry=${height / 2}></ellipse>`;
        else {
          const angle = Math.atan2(b.y - a.y, b.x - a.x);
          const wing = (turn: number) =>
            `${b.x - 8 * Math.cos(angle + turn)},${b.y - 8 * Math.sin(angle + turn)}`;
          const head = note.arrowHead ?? note.type === 'arrow';
          body = svg`<line class="shape" style=${style} x1=${a.x} y1=${a.y} x2=${b.x} y2=${b.y}></line>${
            head
              ? svg`<polygon class="arrow-head" style="fill:${stroke}"
                points="${b.x},${b.y} ${wing(0.45)} ${wing(-0.45)}"></polygon>`
              : nothing
          }`;
        }
      }
      return svg`<g class="annotation ${note.draggable ? 'draggable' : ''} ${
        note.interactive === false ? 'passive' : ''
      }" data-ref=${note.id}
      @pointerdown=${(e: PointerEvent) => handlers.down('annotation', note.id, e)}
      @pointerenter=${() => handlers.act('annotation', note.id, 'hover')}
      @click=${(e: Event) => {
        e.stopPropagation();
        handlers.act('annotation', note.id, 'click');
      }}
      @dblclick=${(e: Event) => {
        e.stopPropagation();
        handlers.edit(note.id);
      }}>${note.tooltip ? svg`<title>${note.tooltip}</title>` : nothing}${body}</g>`;
    });
}
