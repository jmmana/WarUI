import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F19',
  title: 'Scriptable Options (Function-Valued Styles)',
  description: 'Style options can be functions of the bar.',
  expectedBehavior: 'Bars above the threshold change color as it moves.',
  code: "  setup: (chart, target) => {\n    let limit = 60;\n    const apply = () => (chart.barColor = (datum) => ((datum as { sales: number }).sales > limit ? 'var(--war-color-success)' : 'var(--war-color-warning)'));\n    apply();\n    button(target, 'Raise threshold', () => { limit += 10; apply(); });\n  },",
  props: {
    setup: (chart, target) => {
      let limit = 60;
      const apply = () =>
        (chart.barColor = (datum) =>
          (datum as { sales: number }).sales > limit
            ? 'var(--war-color-success)'
            : 'var(--war-color-warning)');
      apply();
      button(target, 'Raise threshold', () => {
        limit += 10;
        apply();
      });
    },
  },
});
