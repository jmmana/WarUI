import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F19',
  title: 'Event Metadata: Source, Sequence and Timestamp',
  description: 'Events carry source, sequence, timestamp and correlation id.',
  expectedBehavior:
    'Clicks report `user`; the button reports `api` with its id; the sequence only grows.',
  code: "  series: twoSeries, legend: true, stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target);\n    chart.addEventListener('war-state-change', (event) => log(JSON.stringify((event as CustomEvent).detail.meta)));\n    button(target, 'API change', () => chart.updateState({ orientation: chart.orientation === 'vertical' ? 'horizontal' : 'vertical' }, { correlationId: 'req-42' }));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target);
      chart.addEventListener('war-state-change', (event) =>
        log(JSON.stringify((event as CustomEvent).detail.meta)),
      );
      button(target, 'API change', () =>
        chart.updateState(
          {
            orientation:
              chart.orientation === 'vertical' ? 'horizontal' : 'vertical',
          },
          { correlationId: 'req-42' },
        ),
      );
    },
  },
});
