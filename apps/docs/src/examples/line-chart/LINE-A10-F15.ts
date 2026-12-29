import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartRangeInputs } from '@warlockcode/warui';

const data = Array.from({ length: 365 }, (_, i) => ({
  category: new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10),
  value: Math.round(50 + 30 * Math.sin(i / 20)),
}));

export default lineChartExample({
  featureId: 'LINE-A10-F15',
  title: 'Range inputs',
  description:
    'Two fields show the window as you pan and set it. Enter, or leaving the pair, applies.',
  expectedBehavior:
    'A reversed or unreadable range shows an error and the chart does not move.',
  code: "  xAxis: { type: 'time' },\n  zoom: { pan: {}, rangeInputs: { format: 'date' } },",
  props: {
    data,
    categoryKey: 'category',
    series: [{ yField: 'value', name: 'Value' }],
    xAxis: { type: 'time' },
    zoom: { pan: {}, rangeInputs: {} },
    setup: (chart, target) => {
      let inputs: WarLineChartRangeInputs = {};
      const apply = (next: WarLineChartRangeInputs) => {
        inputs = { ...inputs, ...next };
        chart.zoom = { pan: {}, rangeInputs: inputs };
      };
      toggle(target, 'inputs', true, (on) => apply({ enabled: on }));
      select(target, 'format', ['date', 'datetime', 'number'], (value) =>
        apply({ format: value as 'date' }),
      );
      select(target, 'locale', ['en', 'es', 'de'], (locale) =>
        apply({ locale }),
      );
    },
  },
});
