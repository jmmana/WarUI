// Public methods: values.
import { BarChartApiState } from './bar-chart-api-state.js';
import type { AccessBar } from './bar-chart-access.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: values. */
export class BarChartApiValues extends BarChartApiState {
  /** Data of one bar per category matching the test. */
  getBars(test?: (bar: AccessBar) => boolean): AccessBar[] {
    const chart = this as unknown as BarChartHost;
    return test ? chart.barList().filter(test) : chart.barList();
  }

  getPlotArea() {
    const chart = this as unknown as BarChartHost;
    return { ...chart.plotBox };
  }

  /** Domain, ticks and pixel range of a value axis (`value` is the only id). */
  getValueScale(axisId = 'value') {
    const chart = this as unknown as BarChartHost;
    if (axisId !== 'value') return undefined;
    const horizontal = chart.plotDirection === 'horizontal';
    const box = chart.plotBox;
    const range: [number, number] = horizontal
      ? [box.x, box.x + box.width]
      : [box.y + box.height, box.y];
    return {
      id: axisId,
      type: this.valueAxis?.type ?? 'linear',
      domain: [chart.domainNow[0], chart.domainNow[1]] as [number, number],
      ticks: [...chart.domainTicks],
      range: range,
    };
  }

  /** Fixes the domain until `resetValueDomain`; returns false for bad input. */
  setValueDomain(axisId: string, domain: [number, number]): boolean {
    const chart = this as unknown as BarChartHost;
    const [min, max] = domain;
    if (
      axisId !== 'value' ||
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min >= max
    )
      return false;
    chart.domainOverride = [min, max];
    chart.domainReason = 'api';
    this.requestUpdate();
    return true;
  }

  resetValueDomain(axisId = 'value'): void {
    const chart = this as unknown as BarChartHost;
    if (axisId !== 'value') return;
    chart.domainOverride = undefined;
    chart.domainHeld = undefined;
    chart.domainReason = 'api';
    this.requestUpdate();
  }

  /** Value at a pixel position of the value axis, honouring log and custom scales. */
  invertValue(axisId: string, pixel: number): number {
    const chart = this as unknown as BarChartHost;
    const scale = chart.getValueScale(axisId);
    if (!scale || !chart.scaleOf) return NaN;
    let lo = scale.domain[0];
    let hi = scale.domain[1];
    const at = (v: number) => chart.scaleOf!(v);
    const rising = at(hi) > at(lo);
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (at(mid) < pixel === rising) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  valueToPixel(value: number): number {
    const chart = this as unknown as BarChartHost;
    return chart.scaleOf?.(value) ?? NaN;
  }

  pixelToValue(pixel: number): number {
    const chart = this as unknown as BarChartHost;
    const zero = chart.valueToPixel(0);
    return (pixel - zero) / (chart.valueToPixel(1) - zero);
  }
}
