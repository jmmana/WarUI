import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';
import type { WarLineChartRangePresets } from '@warlockcode/warui';

const data = Array.from({ length: 1826 }, (_, i) => ({
  category: new Date(Date.UTC(2021, 0, 1 + i)).toISOString().slice(0, 10),
  value: Math.round(100 + i / 10 + 15 * Math.sin(i / 30)),
}));

const items = ['1M', '3M', '6M', 'YTD', '1Y', '5Y', 'All'];

export default lineChartExample({
  featureId: 'LINE-A10-F16',
  title: 'Range presets',
  description:
    'Buttons show the last month, year to date and so on, by the calendar.',
  expectedBehavior:
    'The preset shown is pressed; a manual zoom or pan releases it.',
  code: "  xAxis: { type: 'time' },\n  zoom: { pan: {}, rangePresets: { items: ['1M', 'YTD', '1Y', 'All'], selected: 'All' } },",
  props: {
    data,
    categoryKey: 'category',
    series: [{ yField: 'value', name: 'Price' }],
    xAxis: { type: 'time' },
    zoom: { pan: {}, rangePresets: { items, selected: 'All' } },
    setup: (chart, target) => {
      let presets: WarLineChartRangePresets = { items };
      const apply = (next: WarLineChartRangePresets) => {
        presets = { ...presets, ...next };
        chart.zoom = { pan: {}, rangePresets: presets };
      };
      input(target, 'presets', { type: 'text', value: items.join(',') }, (node) =>
        apply({ items: node.value.split(',').map((item) => item.trim()) }),
      );
      select(target, 'anchor', ['last', 'now', '2024-06-30'], (anchor) =>
        apply({ anchor }),
      );
      select(target, 'position', ['top', 'bottom'], (value) =>
        apply({ position: value as 'top' }),
      );
    },
  },
});
