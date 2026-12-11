import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F26',
  title: 'Accessible scale description',
  description:
    'The value axis gets a generated description with scale, domain and unit; a data table is one toggle away.',
  expectedBehavior:
    'The description under the chart reads: Value axis, linear, 0 to 100 US dollars.',
  code: "  valueAxis: { title: 'US dollars' }, showDataTable: true, // chart.describeValueAxis()",
  props: {
    valueAxis: { title: 'US dollars' },
    showDataTable: true,
    setup(
      chart: {
        describeValueAxis: () => string;
        updateComplete: Promise<unknown>;
      },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('output');
      out.style.display = 'block';
      target.append(out);
      void chart.updateComplete.then(
        () => (out.textContent = chart.describeValueAxis()),
      );
    },
  },
});
