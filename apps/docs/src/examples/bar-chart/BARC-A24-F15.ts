import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F15',
  title: 'Sparkline Mini Bar Mode',
  description: '`sparkline` draws bars without axes, inline with text.',
  expectedBehavior: 'The bars flow inside the sentence.',
  code: "  sparkline: true, width: 120,\n  setup: (chart, target) => {\n    const line = target.ownerDocument.createElement('p');\n    line.append('Sales this year ', chart, ' and still growing.');\n    chart.style.width = 'auto';\n    target.append(line);\n  },",
  props: {
    sparkline: true,
    width: 120,
    setup: (chart, target) => {
      const line = target.ownerDocument.createElement('p');
      line.append('Sales this year ', chart, ' and still growing.');
      chart.style.width = 'auto';
      target.append(line);
    },
  },
});
