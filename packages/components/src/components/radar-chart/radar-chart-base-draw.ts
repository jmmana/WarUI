import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { ChartBox } from '../chart-kit/chart-element.js';
import { type SVGTemplateResult, svg } from 'lit';
import { closed } from './radar-chart-presets.js';
import type { WarRadarChartSeries } from './radar-chart-types.js';
import { shapePath, linePath } from '../sparkline/sparkline-core.js';
import { polarPoint } from './radar-math.js';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseGrid } from './radar-chart-base-grid.js';

/** Series drawing of the radar chart. */
export abstract class RadarChartBaseDraw extends RadarChartBaseGrid {
  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const r = Math.max(
      20,
      Math.min(
        box.height / 2 - 26,
        box.width / 2 - Math.min(90, box.width / 4),
      ),
    );
    host.centre = [box.width / 2, box.height / 2, r];
    host.plot = [box.width, box.height];
    if (!host.axes.length) return [];
    const out = host.gridLayer();
    const names = [...new Set(this.marks.map((m) => m.series!))];
    const shown = names.filter((n) => !this.hiddenKeys.includes(n));
    const drawn = this.computeDrawnValues(marks);
    const bars = host.option('variant', host.variant, 'polygon') === 'bars';
    out.push(...this.renderRange(marks, shown));
    out.push(...this.renderPolygons(marks, shown, drawn, bars));
    out.push(...this.renderOverlays(marks, shown));
    out.push(...this.renderTargets());
    out.push(...this.renderMarks(marks, shown, drawn, bars));
    out.push(...this.renderAnnotations());
    return host.view(out);
  }

  /** Computes the value drawn for each mark after share scaling and stacking. */
  private computeDrawnValues(marks: WarChartMark[]): Map<string, number> {
    const host = getRadarChartHost(this);
    const base = new Map<string, number>();
    const drawn = new Map<string, number>();
    for (const mark of marks) {
      let value = this.shownValue(mark);
      if (host.scaling === 'share') {
        const sum = marks
          .filter((m) => m.series === mark.series)
          .reduce((s, m) => s + m.value, 0);
        value = sum ? (value / sum) * 100 : 0;
      }
      if (host.stacked) {
        value += base.get(mark.label) ?? 0;
        base.set(mark.label, value);
      }
      drawn.set(mark.key, value);
    }
    return drawn;
  }

  /** Shades between the lowest and highest series on each axis. */
  private renderRange(marks: WarChartMark[], shown: string[]): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    if (!(host.range && shown.length > 1)) return [];
    const edge = (pick: (...v: number[]) => number) =>
      closed(
        host.axes.map((axis, i) => {
          const values = marks
            .filter((m) => m.label === axis.name)
            .map((m) => m.value);
          return host.point(i, host.fraction(axis, pick(...values)));
        }),
      );
    return [
      svg`<path part="range" fill-rule="evenodd" d="${edge(Math.max)}${edge(Math.min)}" fill="var(--war-color-on-surface)" opacity="0.12"></path>`,
    ];
  }

  /** Draws the polygon of each shown series, last series first. */
  private renderPolygons(
    marks: WarChartMark[],
    shown: string[],
    drawn: Map<string, number>,
    bars: boolean,
  ): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    const polygonOf = (name: string) =>
      host.axes.map((a) => drawn.get(`${name}/${a.name}`) ?? null);
    if (!bars)
      for (const name of [...shown].reverse()) {
        const own = marks.find((m) => m.series === name);
        if (!own) continue;
        const raw = own.raw as WarRadarChartSeries;
        out.push(
          host.polygon(polygonOf(name), own.color, {
            fill: raw.fill,
            dashed: raw.dashed,
          }),
        );
      }
    return out;
  }

  /** Draws the comparison ghosts, the average and the reference polygons. */
  private renderOverlays(marks: WarChartMark[], shown: string[]): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    const total = (axis: string) =>
      marks.filter((m) => m.label === axis).reduce((s, m) => s + m.value, 0);
    if (this.compareData)
      for (const name of shown) {
        const own = marks.find((m) => m.series === name);
        if (!own) continue;
        out.push(
          host.polygon(
            host.axes.map(
              (a) => host.compareValue({ ...own, label: a.name }) ?? null,
            ),
            own.color,
            { fill: false, dashed: true, part: 'ghost' },
          ),
        );
      }
    if (host.average && shown.length)
      out.push(
        host.polygon(
          host.axes.map(
            (a) =>
              total(a.name) /
              (marks.filter((m) => m.label === a.name).length || 1),
          ),
          'var(--war-color-on-surface)',
          { fill: false, dashed: true, part: 'average' },
        ),
      );
    for (const reference of host.references ?? [])
      out.push(
        host.polygon(
          host.axes.map((a, i) => host.readValue(reference, a, i)),
          reference.color ?? 'var(--war-color-danger)',
          { fill: false, dashed: true, part: 'reference' },
        ),
      );
    return out;
  }

  /** Draws a diamond on each axis that has a target. */
  private renderTargets(): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    host.axes.forEach((axis, i) => {
      if (axis.target === undefined) return;
      const [x, y] = host.point(i, host.fraction(axis, axis.target));
      out.push(
        svg`<path part="target" d=${shapePath('diamond', x, y, 4)} fill="var(--war-color-surface)" stroke="var(--war-color-danger)" stroke-width="2"><title>${host.axisText(axis, axis.target)}</title></path>`,
      );
    });
    return out;
  }

  /** Draws the vertex or bar of every mark with its optional value label. */
  private renderMarks(
    marks: WarChartMark[],
    shown: string[],
    drawn: Map<string, number>,
    bars: boolean,
  ): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const r = host.centre[2];
    const out: SVGTemplateResult[] = [];
    const step = 360 / host.axes.length;
    marks.forEach((mark, index) => {
      const i = host.axes.findIndex((a) => a.name === mark.label);
      const value = drawn.get(mark.key)!;
      const f = host.fraction(host.axes[i]!, value);
      const [x, y] = host.point(i, f);
      const at = shown.indexOf(mark.series!);
      const own = marks.filter((m) => m.series === mark.series);
      const raw = mark.raw as WarRadarChartSeries;
      const extreme =
        mark.value === Math.max(...own.map((m) => m.value)) ||
        mark.value === Math.min(...own.map((m) => m.value));
      const label =
        host.valueLabels === 'all' ||
        (host.valueLabels === 'extremes' && extreme);
      let shape: SVGTemplateResult;
      if (bars) {
        const width = (step * 0.8) / shown.length;
        const from = host.angle(i) - step * 0.4 + at * width;
        const arc = Array.from({ length: 9 }, (_, k) =>
          polarPoint(
            host.centre[0],
            host.centre[1],
            r * f,
            from + (width * k) / 8,
          ),
        );
        shape = svg`<path class="shape" d="${linePath([[host.centre[0], host.centre[1]], ...arc])}Z" fill="${this.fill(mark, index)}" fill-opacity="0.85"></path>`;
      } else
        shape = svg`<path class="shape" d=${shapePath(raw.shape ?? (['circle', 'square', 'diamond', 'triangle'] as const)[at % 4]!, x, y, host.markerSize)} fill="${mark.color}"></path>`;
      out.push(
        this.mark(
          mark,
          index,
          svg`${shape}${label ? svg`<text aria-hidden="true" x=${x + 6} y=${y - 6}>${host.axisText(host.axes[i]!, mark.value)}</text>` : ''}`,
        ),
      );
    });
    return out;
  }

  /** Draws each note beside its axis. */
  private renderAnnotations(): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    for (const note of host.annotations ?? []) {
      const i = host.axes.findIndex((a) => a.name === note.axis);
      if (i < 0) continue;
      const [x, y] = host.point(i, 0.6);
      out.push(
        svg`<text part="annotation" x=${x} y=${y} text-anchor="middle" paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${note.text}</text>`,
      );
    }
    return out;
  }
}
