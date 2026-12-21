/** Lazy part of `war-bar-chart`: line, area, scatter and marker series on the bars. */
import { readPath } from './bar-chart-layout.js';
import { renderCombo } from './bar-chart-combo-render.js';
export {
  computeZero as alignZero,
  computeAt as jitterAt,
  computeDomain as niceDomain,
} from './bar-chart-combo-math.js';
import { computeDomain } from './bar-chart-combo-math.js';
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

export class ComboController {
  hidden = new Set<string>();

  visible(combo: WarBarChartCombo): WarBarChartOverlay[] {
    return combo.series.filter((s) => !this.hidden.has(s.label));
  }

  toggle(label: string): void {
    if (!this.hidden.delete(label)) this.hidden.add(label);
  }

  values(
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

  all(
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
    const [min, max] = computeDomain(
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

  /** Renders the overlays of a layer and the secondary axis. */
  render(combo: WarBarChartCombo, frame: ComboFrame, layer: 'below' | 'above') {
    return renderCombo(this, combo, frame, layer);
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
