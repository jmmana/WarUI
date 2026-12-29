import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F25',
  title: 'Axis descriptions and keyboard inspection',
  description:
    'Each axis is a tab stop: arrows, Home and End read its ticks and Escape returns to the chart. The text under the chart is what is announced.',
  expectedBehavior:
    'Tab reaches the month, sales and cost axes; the sales axis is logarithmic.',
  code: `  yAxis: { title: 'Sales', unit: 'USD', type: 'log', focusable: true },
  accessibility: { axisSummaryTemplate: '{name}: {type}, {min} to {max}. {notes}' }`,
  props: {
    series: [
      { yField: 'net', name: 'Net sales' },
      { yField: 'cost', name: 'Cost', axis: 'y2' },
    ],
    setup: (chart, target) => {
      let isFocusable = true;
      let type: 'linear' | 'log' = 'log';
      let description = '';
      const apply = () => {
        const focusable = isFocusable;
        chart.xAxis = { title: { text: 'Month' }, focusable };
        chart.yAxis = {
          title: { text: 'Sales' },
          unit: 'USD',
          type,
          focusable,
          ...(description && { description }),
        };
        chart.y2Axis = { title: { text: 'Cost' }, unit: 'USD', focusable };
      };
      toggle(target, 'focusable', true, (isOn) => {
        isFocusable = isOn;
        apply();
      });
      select(target, 'axis type', ['log', 'linear'], (value) => {
        type = value as typeof type;
        apply();
      });
      input(target, 'description', { type: 'text' }, (node) => {
        description = node.value;
        apply();
      });
      input(target, 'template', { type: 'text' }, (node) => {
        chart.accessibility = { axisSummaryTemplate: node.value };
      });
      apply();
    },
  },
});
