import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F04',
  title: 'Configurable test ID prefix and attribute',
  description: 'Choose the prefix and the attribute.',
  expectedBehavior: 'The ids use `data-qa` and your prefix.',
  code: "  testId: 'revenue', testIdAttribute: 'data-qa',\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'List ids', () => log([...chart.shadowRoot!.querySelectorAll('[data-qa]')].map((n) => n.getAttribute('data-qa')).join('\\n')));\n  },",
  props: {
    testId: 'revenue',
    testIdAttribute: 'data-qa',
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'List ids', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('[data-qa]')]
            .map((n) => n.getAttribute('data-qa'))
            .join('\n'),
        ),
      );
    },
  },
});
