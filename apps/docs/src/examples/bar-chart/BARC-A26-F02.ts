import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F02',
  title: 'ESM package entry points and subpath exports',
  description:
    'The package ships ESM entries per feature so imports stay small.',
  expectedBehavior: 'Importing a subpath pulls only that feature.',
  code: '  // import { renderToSVG } from "@warlockcode/warui/bar-chart"',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
