import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F08',
  title: 'Null and missing-value semantics',
  description: 'A null reading is a gap, a bridge or zero.',
  expectedBehavior:
    'gap breaks the line, connect draws across, zero drops to the baseline.',
  code: "  missing: 'gap',",
  props: {
    missing: 'gap',
    setup: (chart, target) => {
      for (const mode of ['gap', 'connect', 'zero'] as const)
        button(target, mode, () => {
          chart.missing = mode;
        });
    },
  },
});
