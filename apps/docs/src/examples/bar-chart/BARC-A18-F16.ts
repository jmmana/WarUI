import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F16',
  title: 'Horizontal right-to-left',
  description: 'Bars grow from right to left.',
  expectedBehavior: 'Labels are on the right side.',
  code: "  data: [{ month: 'يناير', sales: 42 }, { month: 'فبراير', sales: 78 }, { month: 'مارس', sales: 61 }], textDirection: 'rtl', orientation: 'horizontal', locale: 'ar-EG',",
  props: {
    data: [
      { month: 'يناير', sales: 42 },
      { month: 'فبراير', sales: 78 },
      { month: 'مارس', sales: 61 },
    ],
    textDirection: 'rtl',
    orientation: 'horizontal',
    locale: 'ar-EG',
  },
});
