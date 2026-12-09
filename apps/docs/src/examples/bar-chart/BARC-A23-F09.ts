import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F09',
  title: 'Data Export (CSV and JSON)',
  description:
    'CSV and JSON export with delimiter, scope and value formatting.',
  expectedBehavior:
    'The CSV has a category column and one per series, separated by semicolons.',
  code: "  series: twoSeries,\n  toolbar: { items: ['export'], export: { formats: ['csv', 'json'], csvDelimiter: ';', dataScope: 'visible', valueFormatter: (v: number) => `${v} EUR` } },\n  onEvent: 'war-export',",
  props: {
    series: twoSeries,
    toolbar: {
      items: ['export'],
      export: {
        formats: ['csv', 'json'],
        csvDelimiter: ';',
        dataScope: 'visible',
        valueFormatter: (v: number) => `${v} EUR`,
      },
    },
    onEvent: 'war-export',
  },
});
