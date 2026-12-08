import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F15',
  title: 'Mirrored layout',
  description: 'Right-to-left order and axis.',
  expectedBehavior:
    'The first category is on the right and ticks are on the right.',
  code: "  data: [{ month: 'يناير', sales: 42 }, { month: 'فبراير', sales: 78 }, { month: 'مارس', sales: 61 }], textDirection: 'rtl', locale: 'ar-EG',",
  props: {
    data: [
      { month: 'يناير', sales: 42 },
      { month: 'فبراير', sales: 78 },
      { month: 'مارس', sales: 61 },
    ],
    textDirection: 'rtl',
    locale: 'ar-EG',
  },
});
