import { presets } from './radar-chart-presets.js';
import type { WarRadarChartSeries, WarRadarChartIndicator } from './radar-chart-types.js';
import { field, toNumber } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { html } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseState } from './radar-chart-base-state.js';

/** Series, values, marks, tooltip and table data of the radar chart. */
export abstract class RadarChartBaseData extends RadarChartBaseState {
  /** Problems found in the current data. */
  getWarnings(): string[] {
    const host = getRadarChartHost(this);
    return [...host.warnings];
  }


  private option<T>(name: string, own: T | undefined, fallback: T): T {
    const host = getRadarChartHost(this);
    return (
      own ?? (presets.get(host.preset)?.[name] as T | undefined) ?? fallback
    );
  }


  private seriesList(records: unknown[]): WarRadarChartSeries[] {
    const host = getRadarChartHost(this);
    if (host.series?.length) return host.series;
    if (!records.length) return [];
    if (field(records[0], 'values')) return records as WarRadarChartSeries[];
    const marks = this.readRecords(records);
    return [
      {
        name: this.text.value,
        values: Object.fromEntries(marks.map((m) => [m.label, m.value])),
      },
    ];
  }


  private readValue(
    series: WarRadarChartSeries,
    axis: WarRadarChartIndicator,
    index: number,
  ): number | null {
    const raw = Array.isArray(series.values)
      ? series.values[index]
      : series.values?.[axis.name];
    if (axis.levels) {
      const at = axis.levels.indexOf(raw as string);
      if (at >= 0) return at;
    }
    return toNumber(raw);
  }


  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const host = getRadarChartHost(this);
    host.warnings = [];
    const series = this.seriesList(records);
    let axes = host.indicators;
    if (!axes?.length) {
      const first = series[0]?.values;
      const names = Array.isArray(first)
        ? first.map((_, i) => String(i + 1))
        : Object.keys(first ?? {});
      axes = names.map((name) => ({ name }));
    }
    host.axes = axes;
    if (series.length && axes.length < 3)
      host.warnings.push('A radar needs at least three axes');
    if (new Set(axes.map((a) => a.name)).size < axes.length)
      host.warnings.push('Duplicate axis names');
    const marks: WarChartMark[] = [];
    series.forEach((s, at) => {
      if (Array.isArray(s.values) && s.values.length !== axes.length)
        host.warnings.push(
          `${s.name}: ${s.values.length} values for ${axes.length} axes`,
        );
      const color = this.colorFor({ key: s.name, color: s.color }, at);
      axes.forEach((axis, i) => {
        const key = `${s.name}/${axis.name}`;
        let value = host.changed.get(key) ?? this.readValue(s, axis, i);
        if (value === null) {
          host.warnings.push(`${s.name}: no value for ${axis.name}`);
          if (host.nullHandling !== 'zero') return;
          value = 0;
        }
        marks.push({
          key,
          label: axis.name,
          series: s.name,
          value,
          color,
          raw: s,
        });
      });
    });
    const report = host.warnings.join('\n');
    if (report && report !== host.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    host.reported = report;
    return marks;
  }


  protected override compareValue(mark: WarChartMark): number | undefined {
    const host = getRadarChartHost(this);
    if (!this.compareData) return undefined;
    const list = this.compareData as WarRadarChartSeries[];
    const own = field(list[0], 'values')
      ? (list.find((s) => s.name === mark.series) ?? list[0]!)
      : {
          name: '',
          values: Object.fromEntries(
            this.readRecords(list).map((m) => [m.label, m.value]),
          ),
        };
    const index = host.axes.findIndex((a) => a.name === mark.label);
    return this.readValue(own, host.axes[index]!, index) ?? undefined;
  }


  private axisText(axis: WarRadarChartIndicator, value: number): string {
    const host = getRadarChartHost(this);
    if (axis.levels) return axis.levels[Math.round(value)] ?? '';
    const text = this.formatValue(value);
    const unit =
      axis.unit ??
      (this.unit
        ? ''
        : (presets.get(host.preset)?.['unit'] as string | undefined));
    return unit ? `${text} ${unit}` : text;
  }


  private axisOf(mark: WarChartMark): WarRadarChartIndicator {
    const host = getRadarChartHost(this);
    return host.axes.find((a) => a.name === mark.label)!;
  }


  protected override describe(mark: WarChartMark): string {
    const axis = this.axisOf(mark);
    const target =
      axis.target === undefined
        ? ''
        : `, ${this.axisText(axis, axis.target)} target`;
    return `${mark.series}, ${mark.label}: ${this.axisText(axis, mark.value)}${target}${this.delta(mark)}`;
  }


  protected override tooltipContent(mark: WarChartMark): unknown {
    if (this.tooltipFormat) return this.tooltipFormat(mark);
    const axis = this.axisOf(mark);
    return html`<strong>${mark.label}</strong>${this.visible()
        .filter((m) => m.label === mark.label)
        .map(
          (m) =>
            html`<div>
              <span
                class="swatch"
                style=${cssomStyle({ background: m.color })}
              ></span>
              ${m.series}: <bdi>${this.axisText(axis, m.value)}</bdi>
            </div>`,
        )}`;
  }


  override getTableData(): WarChartTableData {
    const host = getRadarChartHost(this);
    const names = [...new Set(this.marks.map((m) => m.series!))];
    return {
      header: [this.text.item, ...names],
      rows: host.axes.map((axis) => ({
        key: axis.name,
        datum: axis,
        category: axis.name,
        values: names.map(
          (name) =>
            this.marks.find((m) => m.key === `${name}/${axis.name}`)?.value ??
            null,
        ),
      })),
    };
  }
}
