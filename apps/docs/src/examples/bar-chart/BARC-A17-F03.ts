import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F03',
  title: 'Single tab stop with roving focus',
  description: 'The whole chart is one tab stop with a roving focus.',
  expectedBehavior:
    'Tab enters one bar and the next Tab leaves; coming back restores it.',
  code: "  setup: (chart, target) => {\n    const before = target.ownerDocument.createElement('button');\n    before.textContent = 'Before';\n    chart.before(before);\n    button(target, 'After', () => {});\n    button(target, 'Focus March', () => chart.focusBar('Mar'));\n  },",
  props: {
    setup: (chart, target) => {
      const before = target.ownerDocument.createElement('button');
      before.textContent = 'Before';
      chart.before(before);
      button(target, 'After', () => {});
      button(target, 'Focus March', () => chart.focusBar('Mar'));
    },
  },
});
