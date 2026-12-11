import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F06',
  title: 'Numeric parsing rules',
  description: 'Choose how text and locale formatted numbers are read.',
  expectedBehavior: 'Text such as 1.234,5 is read with the German rules.',
  code: "  dataOptions: { numbers: { locale: 'de' } },",
  props: {
    data: [
      { month: 'Jan', net: '1.234,5' },
      { month: 'Feb', net: '2.001,0' },
      { month: 'Mar', net: '1.500,25' },
    ],
    series: [{ yField: 'net', name: 'Net' }],
    dataOptions: { numbers: { locale: 'de' } },
    setup: (chart, target) => {},
  },
});
