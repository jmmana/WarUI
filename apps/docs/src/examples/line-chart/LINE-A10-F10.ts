import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartYAxis } from '@warlockcode/warui';

const data = Array.from({ length: 60 }, (_, i) => ({
  category: String(i + 1),
  value: i === 45 ? 900 : Math.round(50 + 20 * Math.sin(i / 3)),
}));

export default lineChartExample({
  featureId: 'LINE-A10-F10',
  title: 'Auto-rescale the value axis',
  description:
    'Turn rescaling on and the values in view fill the height, whatever the spike elsewhere.',
  expectedBehavior: 'The y range follows every zoom and pan.',
  code: "  viewport: { x: [0, 30] },\n  zoom: { pan: {} },\n  yAxis: { autoRescale: true, rescalePadding: 0.05 },",
  props: {
    data,
    categoryKey: 'category',
    series: [{ yField: 'value', name: 'Visits' }],
    viewport: { x: [0, 30] },
    zoom: { pan: {} },
    setup: (chart, target) => {
      const apply = (next: WarLineChartYAxis) => {
        chart.yAxis = { ...chart.yAxis, ...next };
      };
      toggle(target, 'auto-rescale', false, (autoRescale) =>
        apply({ autoRescale }),
      );
      input(target, 'padding %', { type: 'number', value: '5' }, (node) =>
        apply({ rescalePadding: Number(node.value) / 100 }),
      );
      toggle(target, 'include zero', false, (includeZero) =>
        apply({ includeZero }),
      );
      toggle(target, 'animate', false, (rescaleAnimation) =>
        apply({ rescaleAnimation }),
      );
    },
  },
});
