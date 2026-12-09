import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F03',
  title: 'Partial Option Updates (Merge vs Replace)',
  description: 'Merge a patch or replace the options set so far.',
  expectedBehavior: 'Merge keeps earlier changes; replace restores them.',
  code: "  onEvent: 'war-options-change',\n  setup: (chart, target) => {\n    button(target, 'Merge grid', () => chart.setOptions({ grid: true }));\n    button(target, 'Merge values', () => chart.setOptions({ showValues: true }));\n    button(target, 'Replace with corners', () => chart.setOptions({ cornerRadius: 8 }, { mode: 'replace' }));\n  },",
  props: {
    onEvent: 'war-options-change',
    setup: (chart, target) => {
      button(target, 'Merge grid', () => chart.setOptions({ grid: true }));
      button(target, 'Merge values', () =>
        chart.setOptions({ showValues: true }),
      );
      button(target, 'Replace with corners', () =>
        chart.setOptions({ cornerRadius: 8 }, { mode: 'replace' }),
      );
    },
  },
});
