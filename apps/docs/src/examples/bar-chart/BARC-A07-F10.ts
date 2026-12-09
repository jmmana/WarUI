import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F10',
  title: 'Contrast-aware text',
  description: 'Labels pick the theme color that contrasts best with each bar.',
  expectedBehavior: 'Dark bars get light text and pale bars dark text.',
  code: "  data: [{ month: 'Jan', sales: 42, tint: 'midnightblue' }, { month: 'Feb', sales: 78, tint: 'gold' }, { month: 'Mar', sales: 61, tint: 'darkred' }, { month: 'Apr', sales: 93, tint: 'lightcyan' }], colorKey: 'tint', dataLabels: { position: 'center', style: { color: 'auto' } },",
  props: {
    data: [
      { month: 'Jan', sales: 42, tint: 'midnightblue' },
      { month: 'Feb', sales: 78, tint: 'gold' },
      { month: 'Mar', sales: 61, tint: 'darkred' },
      { month: 'Apr', sales: 93, tint: 'lightcyan' },
    ],
    colorKey: 'tint',
    dataLabels: { position: 'center', style: { color: 'auto' } },
  },
});
