import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F03',
  title: 'Stable test ID scheme',
  description: '`testId` adds stable ids to the parts.',
  expectedBehavior: 'Bars are named by series and category.',
  code: "  testId: 'sales',\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'List ids', () => log([...chart.shadowRoot!.querySelectorAll('[data-testid]')].map((n) => n.getAttribute('data-testid')).join('\\n')));\n  },",
  props: {
    testId: 'sales',
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'List ids', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('[data-testid]')]
            .map((n) => n.getAttribute('data-testid'))
            .join('\n'),
        ),
      );
    },
  },
});
