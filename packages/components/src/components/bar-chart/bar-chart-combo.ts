/** Lazy part of `war-bar-chart`: line, area, scatter and marker series on the bars. */
import { nothing, svg } from 'lit';
import { readPath } from './bar-chart-layout.js';
import type { WarBarChartRow } from './bar-chart-types.js';

export interface WarBarChartOverlay {
  type: 'line' | 'area' | 'scatter' | 'marker';
  /** Field of the value; for scatter it may hold a list of values. */
  key?: string;
  /** Draw the total of the visible bars of each category. */
  source?: 'stackTotal';
  label: string;
  color?: string;
  axis?: 'primary' | 'secondary';
  /** Field of the lower edge of an area range. */
  lowKey?: string;
  fillOpacity?: number;
  /** Horizontal spread of scatter points, as a share of the band. */
  jitter?: number;
  seed?: number;
  shape?: 'circle' | 'square' | 'diamond';
  size?: number;
  /** Width of a marker as a share of the band. Default 0.8. */
  widthRatio?: number;
  /** `below` draws behind the bars. Default `above`. */
  layer?: 'below' | 'above';
  zIndex?: number;
  legendGroup?: string;
}

export interface WarBarChartCombo {
  series: WarBarChartOverlay[];
  secondary?: {
    title?: string;
    min?: number;
    max?: number;
    format?: (value: number) => string;
    /** Puts both zeros on the same line. */
    alignZero?: boolean;
    /** Color the ticks like this overlay. */
    colorOf?: string;
  };
}

export interface ComboFrame {
  rows: readonly WarBarChartRow[];
  /** Total of the visible bars per category. */
  totals: number[];
  horizontal: boolean;
  plot: { x: number; y: number; width: number; height: number };
  band: number;
  bandStart: (index: number) => number;
  scale: (value: number) => number;
  ticks: number[];
  percent: boolean;
  format: (value: number) => string;
}

/** A repeatable pseudo-random number between -0.5 and 0.5. */
export function jitterAt(seed: number, category: number, point: number) {
  const x = Math.sin(seed * 997 + category * 131 + point * 17) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

/** Round steps from at or under `low` to at or over `high`. */
export function niceDomain(low: number, high: number): [number, number] {
  const span = high - low || Math.abs(high) || 1;
  const rough = span / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= rough)! * power;
  return [Math.floor(low / step) * step, Math.ceil(high / step) * step];
}

/** Moves one end of a domain so zero sits at `share` of its height. */
export function alignZero(
  [low, high]: [number, number],
  share: number,
): [number, number] {
  if (share <= 0) return [0, Math.max(high, 0)];
  if (share >= 1) return [Math.min(low, 0), 0];
  const size = Math.max(-low / share, high / (1 - share));
  return [-share * size, (1 - share) * size];
}

export class ComboController {
  hidden = new Set<string>();

  private visible(combo: WarBarChartCombo): WarBarChartOverlay[] {
    return combo.series.filter((s) => !this.hidden.has(s.label));
  }

  toggle(label: string): void {
    if (!this.hidden.delete(label)) this.hidden.add(label);
  }

  private values(
    overlay: WarBarChartOverlay,
    row: WarBarChartRow,
    total: number,
    key = overlay.key,
  ): number[] {
    if (overlay.source === 'stackTotal') return [total];
    const raw = readPath(row.datum, key ?? '');
    return (Array.isArray(raw) ? raw : [raw])
      .filter((v) => v !== null && v !== undefined && v !== '')
      .map(Number)
      .filter(Number.isFinite);
  }

  private all(
    combo: WarBarChartCombo,
    rows: readonly WarBarChartRow[],
    totals: number[],
    axis: 'primary' | 'secondary',
  ): number[] {
    return this.visible(combo)
      .filter((o) => (o.axis ?? 'primary') === axis)
      .flatMap((o) =>
        rows.flatMap((row, i) => [
          ...this.values(o, row, totals[i]!),
          ...(o.lowKey ? this.values(o, row, 0, o.lowKey) : []),
        ]),
      );
  }

  /** True when a visible overlay needs the second axis. */
  hasSecondary(combo: WarBarChartCombo): boolean {
    return this.visible(combo).some((o) => o.axis === 'secondary');
  }

  /** Range the primary axis must cover for the overlays bound to it. */
  extent(
    combo: WarBarChartCombo,
    rows: readonly WarBarChartRow[],
    totals: number[],
    stacked: boolean,
  ): { min?: number; max?: number } {
    const extra = this.all(combo, rows, totals, 'primary');
    if (!extra.length) return {};
    const bars = stacked
      ? totals
      : rows.flatMap((r) => r.values.map((v) => v ?? 0));
    const [min, max] = niceDomain(
      Math.min(0, ...extra, ...bars),
      Math.max(0, ...extra, ...bars),
    );
    return { min, max };
  }

  /** Tooltip rows of the overlays at a category. */
  rows(
    combo: WarBarChartCombo,
    row: WarBarChartRow,
    total: number,
    format: (value: number) => string,
  ) {
    return this.visible(combo).map((o) => {
      const values = this.values(o, row, total);
      const text = (v: number) =>
        o.axis === 'secondary' && combo.secondary?.format
          ? combo.secondary.format(v)
          : format(v);
      return {
        label: o.label,
        value: values[0] ?? null,
        text: values.map(text).join(', ') || '–',
        color: this.color(combo, o),
      };
    });
  }

  color(combo: WarBarChartCombo, overlay: WarBarChartOverlay): string {
    const index = combo.series.indexOf(overlay);
    const token = ['danger', 'warning', 'info', 'secondary'][index % 4]!;
    return overlay.color ?? `var(--war-color-${token})`;
  }

  render(combo: WarBarChartCombo, frame: ComboFrame, layer: 'below' | 'above') {
    const { rows, totals, horizontal, plot, band, bandStart, scale } = frame;
    const second = this.all(combo, rows, totals, 'secondary');
    let domain = niceDomain(Math.min(0, ...second), Math.max(0, ...second));
    domain = [
      combo.secondary?.min ?? domain[0],
      combo.secondary?.max ?? domain[1],
    ];
    if (combo.secondary?.alignZero) {
      const zero = scale(0);
      domain = alignZero(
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
    const point = (along: number, value: number) =>
      horizontal ? [value, along] : [along, value];
    const draw = (overlay: WarBarChartOverlay) => {
      // A percent stack has no meaningful total line.
      if (frame.percent && overlay.source === 'stackTotal') return nothing;
      const map = overlay.axis === 'secondary' ? secondary : scale;
      const color = this.color(combo, overlay);
      const centre = (i: number) => bandStart(i) + band / 2;
      const at = (i: number, key?: string) => {
        const [v] = this.values(overlay, rows[i]!, totals[i]!, key);
        return v === undefined ? undefined : point(centre(i), map(v));
      };
      if (overlay.type === 'line' || overlay.type === 'area') {
        const top = rows.map((_, i) => at(i));
        const path = top
          .map((p, i) =>
            p ? `${i && top[i - 1] ? 'L' : 'M'}${p.join(',')}` : '',
          )
          .join('');
        if (overlay.type === 'line')
          return svg`<path class="overlay-line" part="overlay" d=${path} style="stroke:${color}"></path>
            ${top.map((p) =>
              p
                ? svg`<circle class="overlay-point" part="overlay" cx=${p[0]} cy=${p[1]} r="3" style="fill:${color}"></circle>`
                : nothing,
            )}`;
        const present = rows.map((_, i) => i).filter((i) => top[i]);
        const base = present
          .map(
            (i) =>
              (overlay.lowKey && at(i, overlay.lowKey)) ??
              point(centre(i), map(0)),
          )
          .reverse();
        return svg`<path class="overlay-area" part="overlay"
          d="M${present.map((i) => top[i]!.join(',')).join('L')}L${base.join('L')}Z"
          style="fill:${color};stroke:${color};fill-opacity:${overlay.fillOpacity ?? 0.3}"></path>`;
      }
      return rows.map((row, i) =>
        this.values(overlay, row, totals[i]!).map((value, n) => {
          const spread =
            jitterAt(overlay.seed ?? 1, i, n) *
            Math.min(1, overlay.jitter ?? 0) *
            band;
          const [x, y] = point(centre(i) + spread, map(value)) as [
            number,
            number,
          ];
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
        }),
      );
    };
    const drawn = this.visible(combo)
      .filter((o) => (o.layer ?? 'above') === layer)
      .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
    const axis = combo.secondary;
    const tied = combo.series.find((s) => s.label === axis?.colorOf);
    const style = tied ? `fill:${this.color(combo, tied)}` : '';
    const [from, to] = niceDomain(domain[0], domain[1]);
    const gap = (to - from) / 4;
    // Counted from zero so an aligned zero is always labelled.
    const steps = Array.from(
      { length: 13 },
      (_, i) => (Math.ceil(domain[0] / gap - 1e-9) + i) * gap,
    ).filter((v) => v <= domain[1] + 1e-9);
    return svg`<g class="overlays" aria-hidden="true">${drawn.map(draw)}</g>
      ${
        layer === 'above' && this.hasSecondary(combo)
          ? svg`<g class="secondary-axis">${steps.map((v) => {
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
            }</g>`
          : nothing
      }`;
  }

  /** Text for screen readers. */
  summary(
    combo: WarBarChartCombo,
    rows: readonly WarBarChartRow[],
    totals: number[],
    format: (value: number) => string,
  ): string {
    return this.visible(combo)
      .map(
        (o) =>
          `${o.label}: ${rows
            .map(
              (row, i) =>
                `${row.category} ${this.values(o, row, totals[i]!)
                  .map(format)
                  .join(' ')}`,
            )
            .join(', ')}`,
      )
      .join('. ');
  }
}
