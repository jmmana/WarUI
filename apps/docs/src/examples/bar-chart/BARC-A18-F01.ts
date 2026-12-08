import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F01',
  title: 'Locale option',
  description: 'The locale property, else the closest lang attribute.',
  expectedBehavior: 'Switch locales: separators change.',
  code: "  data: [{ month: 'Jan', sales: 1234567 }, { month: 'Feb', sales: 2345678 }, { month: 'Mar', sales: 987654 }], showValues: true, locale: 'de-DE', buttons: [['en-US', (c) => { c.locale = 'en-US'; }], ['de-DE', (c) => { c.locale = 'de-DE'; }]],",
  props: {
    data: [
      { month: 'Jan', sales: 1234567 },
      { month: 'Feb', sales: 2345678 },
      { month: 'Mar', sales: 987654 },
    ],
    showValues: true,
    locale: 'de-DE',
    buttons: [
      [
        'en-US',
        (c) => {
          c.locale = 'en-US';
        },
      ],
      [
        'de-DE',
        (c) => {
          c.locale = 'de-DE';
        },
      ],
    ],
  },
});
