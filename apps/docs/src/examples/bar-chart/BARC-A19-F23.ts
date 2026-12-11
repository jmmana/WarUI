import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F23',
  title: 'Print pagination and page-break control',
  description:
    'print.paginate splits categories over pages with one shared value scale.',
  expectedBehavior:
    'Print shows page frames, each with its axis, legend and caption; no bar crosses a page edge.',
  code: "  orientation: 'horizontal', print: { paginate: true, rowsPerPage: 'auto', repeatAxes: true, repeatLegend: true, pageCaption: 'Page {n} of {total}' }",
  props: {
    data: Array.from({ length: 200 }, (_, i) => ({
      month: `Category ${i + 1}`,
      sales: 20 + ((i * 29) % 80),
    })),
    orientation: 'horizontal',
    print: {
      paginate: true,
      rowsPerPage: 'auto',
      repeatAxes: true,
      repeatLegend: true,
      pageCaption: 'Page {n} of {total}',
    },
    toolbar: { items: ['print'] },
  },
});
