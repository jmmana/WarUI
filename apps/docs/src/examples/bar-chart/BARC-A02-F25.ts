import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F25',
  title: 'Keyboard and screen-reader navigation of layouts',
  description:
    'A stacked chart reachable by keyboard, with a layout description and a data table.',
  expectedBehavior:
    'Arrow keys, Home and End move focus. describeLayout() names the layout and getDataTable() mirrors it with totals.',
  code: '  // chart.describeLayout(); chart.getDataTable()',
  props: {
    data: [
      { m: 'Q1', a: 20, b: 30 },
      { m: 'Q2', a: 25, b: 35 },
    ],
    categoryKey: 'm',
    layout: 'stacked',
    series: [
      { key: 'a', stack: 's' },
      { key: 'b', stack: 's' },
    ],
    setup(
      chart: HTMLElement & { describeLayout: () => string },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('p');
      out.textContent = chart.describeLayout();
      target.append(out);
    },
  },
});
