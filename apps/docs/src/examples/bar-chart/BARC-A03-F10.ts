import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F10',
  title: 'NaN, Infinity and type coercion policy',
  description:
    'coerce parses numeric strings such as 1,200; NaN, Infinity and text are rejected and reported by getDiagnostics().',
  expectedBehavior:
    'Jan and Feb are drawn (12 and 1200); Mar to May are gaps, listed in getDiagnostics() with row, raw value and reason.',
  code: "  data: [{ month: 'Jan', sales: '12' }, { month: 'Feb', sales: '1,200' }, { month: 'Mar', sales: 'N/A' }, { month: 'Apr', sales: Infinity }, { month: 'May', sales: NaN }], coerce: 'number', invalidValueMode: 'gap',",
  props: {
    data: [
      { month: 'Jan', sales: '12' },
      { month: 'Feb', sales: '1,200' },
      { month: 'Mar', sales: 'N/A' },
      { month: 'Apr', sales: Infinity },
      { month: 'May', sales: NaN },
    ],
    coerce: 'number',
    invalidValueMode: 'gap',
  },
});
