import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F14',
  title: 'Runtime switching',
  description: 'Changing locale re-renders text and numbers.',
  expectedBehavior: 'Press the buttons.',
  code: "  data: [{ month: 'Jan', sales: 1234567 }, { month: 'Feb', sales: 2345678 }, { month: 'Mar', sales: 987654 }], tableToggle: true, buttons: [['es-ES', (c) => { c.locale = 'es-ES'; }], ['en-US', (c) => { c.locale = 'en-US'; }]],",
  props: {
    data: [
      { month: 'Jan', sales: 1234567 },
      { month: 'Feb', sales: 2345678 },
      { month: 'Mar', sales: 987654 },
    ],
    tableToggle: true,
    buttons: [
      [
        'es-ES',
        (c) => {
          c.locale = 'es-ES';
        },
      ],
      [
        'en-US',
        (c) => {
          c.locale = 'en-US';
        },
      ],
    ],
  },
});
