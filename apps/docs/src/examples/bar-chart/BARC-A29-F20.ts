import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F20',
  title: 'Deterministic Local Chart Summaries (No AI Services)',
  description: 'Summaries are computed in the page by fixed rules.',
  expectedBehavior: 'The same data always gives the same sentence.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Read summary', () => log([...chart.shadowRoot!.querySelectorAll('p.sr')].map((p) => p.textContent!.trim()).filter(Boolean).join(' ')));\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Read summary', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('p.sr')]
            .map((p) => p.textContent!.trim())
            .filter(Boolean)
            .join(' '),
        ),
      );
    },
  },
});
