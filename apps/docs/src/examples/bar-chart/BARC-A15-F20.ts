import {
  barChartExample,
  mixed,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F20',
  title: 'Class-Name API',
  description:
    'Your classes on the chart, plot and bars, plus stable modifier classes.',
  expectedBehavior:
    'Bars over 70 get `over-target`; selected and negative bars have modifier classes.',
  code: "  data: mixed, selectionMode: 'multiple', appearance: { classNames: { root: 'sales-chart', plot: 'sales-plot', bar: 'sales-bar' }, barClass: (datum) => ((datum as { sales: number }).sales > 40 ? 'over-target' : undefined) },\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'List classes', () => log([...chart.shadowRoot!.querySelectorAll('.war-barchart__bar')].map((b) => b.getAttribute('class')!.replace(/\\s+/g, ' ')).join('\\n')));\n  },",
  props: {
    data: mixed,
    selectionMode: 'multiple',
    appearance: {
      classNames: { root: 'sales-chart', plot: 'sales-plot', bar: 'sales-bar' },
      barClass: (datum) =>
        (datum as { sales: number }).sales > 40 ? 'over-target' : undefined,
    },
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'List classes', () =>
        log(
          [...chart.shadowRoot!.querySelectorAll('.war-barchart__bar')]
            .map((b) => b.getAttribute('class')!.replace(/\s+/g, ' '))
            .join('\n'),
        ),
      );
    },
  },
});
