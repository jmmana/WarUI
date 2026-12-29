import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';

const departments = Array.from({ length: 40 }, (_, i) => ({
  month: `Regional sales department ${i + 1}`,
  net: 40 + ((i * 13) % 50),
}));

export default lineChartExample({
  featureId: 'LINE-A06-F07',
  title: 'Long category labels',
  description:
    "Labels that do not fit turn, wrap or are skipped; 'hide' is the skip strategy.",
  expectedBehavior:
    'No label covers another; a truncated label shows its full text on hover or focus.',
  code: `  xAxis: { labels: { overflow: 'auto', maxWidth: 80 } }`,
  props: {
    data: departments,
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { labels: { overflow: 'auto', maxWidth: 80 } },
    setup: (chart, target) => {
      const set = (next: object) => {
        chart.xAxis = { labels: { ...chart.xAxis?.labels, ...next } };
      };
      select(
        target,
        'overflow',
        ['auto', 'rotate', 'wrap', 'truncate', 'hide'],
        (overflow) => set({ overflow }),
      );
      select(target, 'rotation', ['0', '-45', '-90'], (value) =>
        set({ rotation: Number(value) }),
      );
      input(
        target,
        'maxWidth',
        { type: 'range', min: '40', max: '160', step: '10', value: '80' },
        (node) => set({ maxWidth: Number(node.value) }),
      );
      input(
        target,
        'width',
        { type: 'range', min: '320', max: '1200', step: '40', value: '640' },
        (node) => {
          chart.width = Number(node.value);
        },
      );
    },
  },
});
