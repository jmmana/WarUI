import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F02',
  title: 'ARIA graphics role structure',
  description: 'ARIA graphics roles for the chart and its bars.',
  expectedBehavior:
    'The roles listed are graphics-document and graphics-symbol; the default is group and img.',
  code: "  series: twoSeries, accessibility: { roleStructure: 'graphics' },\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Show roles', () => log([...chart.shadowRoot!.querySelectorAll('svg, .bar')].slice(0, 4).map((n) => `${n.getAttribute('role')} ${n.getAttribute('aria-label') ?? ''}`).join('\\n')));\n  },",
  props: {
    series: twoSeries,
    accessibility: { roleStructure: 'graphics' },
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Show roles', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('svg, .bar')]
            .slice(0, 4)
            .map(
              (n) =>
                `${n.getAttribute('role')} ${n.getAttribute('aria-label') ?? ''}`,
            )
            .join('\n'),
        ),
      );
    },
  },
});
