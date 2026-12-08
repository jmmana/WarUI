import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F09',
  title: 'Inline numeric entry',
  description: 'Inline numeric entry.',
  expectedBehavior: 'Double-click a bar or press Enter and type a value.',
  code: "  editing: { enabled: true, inlineEditor: true, parseValue: (text) => Number(text.replace(',', '.')) },",
  props: {
    editing: {
      enabled: true,
      inlineEditor: true,
      parseValue: (text) => Number(text.replace(',', '.')),
    },
  },
});
