// Public methods: series.
import { BarChartApiLayout } from './bar-chart-api-layout.js';
import type { WarBarChartLegendItem } from './bar-chart-types.js';
import { getSeriesList, getSeriesLabel, getSeriesColor } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { setSeriesVisible, isSeriesHidden } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: series. */
export class BarChartApiSeries extends BarChartApiLayout {
  /** Hides the series with this label. */
  hideSeries(label: string): void {
    const chart = this as unknown as BarChartHost;
    setSeriesVisible(chart, label, false);
  }

  /** Shows the series with this label. */
  showSeries(label: string): void {
    const chart = this as unknown as BarChartHost;
    setSeriesVisible(chart, label, true);
  }

  /** Shows every series again. */
  showAllSeries(): void {
    const chart = this as unknown as BarChartHost;
    getSeriesList(chart).forEach((_, i) =>
      setSeriesVisible(chart, getSeriesLabel(chart, i), true),
    );
  }

  /** Entries of the legend, for a legend of your own. */
  getLegendItems(): WarBarChartLegendItem[] {
    const chart = this as unknown as BarChartHost;
    return getSeriesList(chart).map((item, i) => ({
      label: getSeriesLabel(chart, i),
      color: getSeriesColor(chart, i),
      visible: !isSeriesHidden(chart, i),
      highlighted: chart.highlighted === i,
      group: item.legendGroup,
    }));
  }

  toggleSeries(label: string, visible?: boolean): void {
    const chart = this as unknown as BarChartHost;
    setSeriesVisible(chart, label, visible ?? this.hiddenSeries.includes(label));
  }

  highlightSeries(label: string | undefined): void {
    const chart = this as unknown as BarChartHost;
    const at = getSeriesList(chart).findIndex(
      (_, i) => getSeriesLabel(chart, i) === label,
    );
    chart.highlighted = at < 0 ? undefined : at;
  }

  /** Shows only this series. */
  isolateSeries(label: string): void {
    const chart = this as unknown as BarChartHost;
    getSeriesList(chart).forEach((_, i) =>
      setSeriesVisible(chart, getSeriesLabel(chart, i), getSeriesLabel(chart, i) === label),
    );
  }

  /** Applies what another chart of the same `linkGroup` did. */
  receiveLink(kind: 'hover' | 'selection' | 'hidden', value: unknown): void {
    const chart = this as unknown as BarChartHost;
    if (kind === 'selection') this.selectedKeys = value as string[];
    else if (kind === 'hidden') this.hiddenSeries = value as string[];
    else {
      const hit = value as
        { category: string; index: number } | string | undefined;
      const category = typeof hit === 'object' ? hit.category : hit;
      const found =
        this.sync?.match === 'index' && typeof hit === 'object'
          ? chart.shapes.find((s) => s.category === hit.index)
          : chart.shapes.find((s) => getRawCategory(chart, s.category) === category);
      if (this.sync)
        this.emit('sync-hover', {
          category: found ? getRawCategory(chart, found.category) : undefined,
          index: found?.category,
        });
      if (this.sync?.showTooltips !== false || !this.sync)
        chart.hovered = found?.id;
    }
  }
}
