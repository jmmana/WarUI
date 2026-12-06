import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F02',
    title: 'Large data sets',
    description:
      'Chart points beyond max-points are summarised by head, stride or extremes sampling. Windowing finds the nearest point in a sorted window. The summary is marked and written as text.',
    expectedBehavior:
      'Choose a data size and method, then move over the chart. Lookups stay instant and the summary line says how many points are hidden.',
    controls: [
      numeric('size', 'Points', 50000, 0, 500000),
      choice('method', 'Method', 'stride', ['head', 'stride', 'extremes']),
      check('windowing', 'Windowing', true),
    ],
    render(target, { size, method, windowing }) {
      const { doc, tip, output } = demo(target);
      const count = Math.max(0, Number(size));
      const chart = doc.createElement('div');
      chart.setAttribute('role', 'group');
      chart.setAttribute('aria-label', 'Large chart');
      chart.style.cssText =
        'width:min(100%,32rem);height:10rem;border:1px solid currentColor';
      const info = output('');
      const tooltip = tip(chart, {
        pattern: 'chart',
        openDelay: 0,
        maxPoints: 2000,
        sampling: String(method) as 'head' | 'stride' | 'extremes',
        windowing: windowing === true,
        chartPoints: Array.from({ length: count }, (_, i) => ({
          x: i / Math.max(1, count - 1),
          y: 0.5 + 0.4 * Math.sin(i / 300),
          label: `Point ${i}`,
        })),
      });
      const refresh = () => {
        const summary = tooltip.getState().summary;
        info.textContent = summary
          ? `Showing ${summary.shown} of ${summary.total} points (${summary.method}); ${summary.hidden} summarised.`
          : 'No data to summarise.';
      };
      tooltip.addEventListener('war-content-change', refresh);
      refresh();
      setTimeout(refresh, 100);
    },
  },
  '<div style="width:16rem;height:8rem"></div>',
  [
    ['pattern', 'chart'],
    ['max-points', '2000'],
    ['sampling', 'stride'],
    ['windowing', true],
  ],
  "tip.chartPoints = Array.from({ length: 50000 }, (_, i) => ({ x: i / 49999, y: 0.5, label: 'Point ' + i }));\nconsole.log(tip.getState().summary);",
);
