import { barChartExample, note } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F02',
  title: 'Runtime Option Validation and Developer Warnings',
  description: '`validate` reports unknown options and wrong types.',
  expectedBehavior: 'Each problem names the option.',
  code: "  setup: (chart, target) => {\n    const type = chart.constructor as unknown as { validate(o: object): { option: string; problem: string }[] };\n    note(target, type.validate({ height: 'tall', colour: 'red' }).map((p) => `${p.option}: ${p.problem}`).join('\\n'));\n  },",
  props: {
    setup: (chart, target) => {
      const type = chart.constructor as unknown as {
        validate(o: object): { option: string; problem: string }[];
      };
      note(
        target,
        type
          .validate({ height: 'tall', colour: 'red' })
          .map((p) => `${p.option}: ${p.problem}`)
          .join('\n'),
      );
    },
  },
});
