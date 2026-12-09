import { barChartExample, note } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F01',
  title: 'Apache-2.0 License Metadata at Runtime',
  description: 'The license is readable at run time.',
  expectedBehavior: 'The line shows Apache-2.0.',
  code: '  setup: (chart, target) => { note(target, `License: ${(chart.constructor as unknown as { license: string }).license}`); },',
  props: {
    setup: (chart, target) => {
      note(
        target,
        `License: ${(chart.constructor as unknown as { license: string }).license}`,
      );
    },
  },
});
