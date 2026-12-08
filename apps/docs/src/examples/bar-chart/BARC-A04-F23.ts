import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F23',
  title: 'RTL labels',
  description: 'Mixed Arabic and Latin labels in a mirrored chart.',
  expectedBehavior:
    'Categories run right to left and each label keeps its own text direction.',
  code: "  textDirection: 'rtl', locale: 'ar', data: [{ month: 'يناير 2026', sales: 40 }, { month: 'فبراير (Q1)', sales: 70 }, { month: 'مارس', sales: 55 }],",
  props: {
    textDirection: 'rtl',
    locale: 'ar',
    data: [
      { month: 'يناير 2026', sales: 40 },
      { month: 'فبراير (Q1)', sales: 70 },
      { month: 'مارس', sales: 55 },
    ],
  },
});
