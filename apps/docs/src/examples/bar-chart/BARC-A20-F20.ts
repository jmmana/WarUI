import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F20',
  title: 'Summary and paged table',
  description: 'Summary and paged table.',
  expectedBehavior: 'A generated summary and a table of 10 rows per page.',
  code: '  data: many(100), showDataTable: true, pipeline: { tablePageSize: 10, describe: (s) => `${s.count} bars, ${s.min} to ${s.max}, ${s.trend}` },',
  props: {
    data: many(100),
    showDataTable: true,
    pipeline: {
      tablePageSize: 10,
      describe: (s) => `${s.count} bars, ${s.min} to ${s.max}, ${s.trend}`,
    },
  },
});
