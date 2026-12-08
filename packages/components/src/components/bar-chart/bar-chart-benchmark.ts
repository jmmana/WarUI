/** Runs the benchmark scenarios against real charts. */
import { benchmarkScenarios } from './bar-chart-perf-rules.js';
import type { WarBarChartBenchmarkResult } from './bar-chart-perf-types.js';

export async function runBenchmark(
  ids?: string[],
  onResult?: (result: WarBarChartBenchmarkResult) => void,
): Promise<WarBarChartBenchmarkResult[]> {
  const results: WarBarChartBenchmarkResult[] = [];
  for (const scenario of benchmarkScenarios) {
    if (ids && !ids.includes(scenario.id)) continue;
    const rows = (shift: number) =>
      Array.from({ length: scenario.bars }, (_, i) => ({
        category: `c${i}`,
        value: ((i + shift) * 37) % 101,
      }));
    const chart = document.createElement('war-bar-chart');
    Object.assign(chart, {
      width: 800,
      noAnimation: true,
      performance: { renderMode: scenario.mode },
      zoom: scenario.kind === 'zoom' ? { enabled: true } : undefined,
    });
    chart.style.cssText = 'position:absolute;left:-10000px';
    let start = performance.now();
    chart.data = rows(0);
    document.body.append(chart);
    await chart.updateComplete;
    if (scenario.kind !== 'render') start = performance.now();
    if (scenario.kind === 'update') chart.data = rows(1);
    else if (scenario.kind === 'zoom') chart.zoomBy(2);
    else if (scenario.kind === 'hover') chart.getBarAtPoint(400, 250);
    else if (scenario.kind === 'stream')
      for (let i = 0; i < 20; i++) {
        chart.appendData({ category: `s${i}`, value: i });
        await chart.updateComplete;
      }
    await chart.updateComplete;
    const ms = performance.now() - start;
    chart.remove();
    const result = { ...scenario, ms, pass: ms <= scenario.budgetMs };
    results.push(result);
    onResult?.(result);
  }
  return results;
}
