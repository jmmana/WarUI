import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F11',
  title: 'Missing series values in multi-series data',
  description: 'Product C has no rows for Q1 and Q2; its slot collapses.',
  expectedBehavior: 'Q1 and Q2 groups narrow to two bars.',
  code: "  data: rows, seriesField: 'product', valueKey: 'units', categoryKey: 'quarter', fillMissing: 'collapse',  // 'gap' | 'zero' | 'collapse'",
  props: {
    data: [
      { quarter: 'Q1', product: 'A', units: 30 },
      { quarter: 'Q1', product: 'B', units: 22 },
      { quarter: 'Q2', product: 'A', units: 34 },
      { quarter: 'Q2', product: 'B', units: 25 },
      { quarter: 'Q3', product: 'A', units: 38 },
      { quarter: 'Q3', product: 'B', units: 27 },
      { quarter: 'Q3', product: 'C', units: 12 },
      { quarter: 'Q4', product: 'A', units: 41 },
      { quarter: 'Q4', product: 'B', units: 30 },
      { quarter: 'Q4', product: 'C', units: 19 },
    ],
    categoryKey: 'quarter',
    valueKey: 'units',
    seriesField: 'product',
    fillMissing: 'collapse',
  },
});
