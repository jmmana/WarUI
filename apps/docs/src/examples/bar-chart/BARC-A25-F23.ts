import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F23',
  title: 'Event Log Replay',
  description: 'Record the event log and replay it.',
  expectedBehavior:
    'The replay walks through each change and ends in the recorded state.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple', stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target, 'interact, then replay');\n    const progress = (step: number, total: number) => log(`step ${step} of ${total}`);\n    button(target, 'Replay', () => chart.replayEvents(chart.getEventLog(), { onProgress: progress }));\n    button(target, 'Seek to step 1', () => chart.replayEvents(chart.getEventLog(), { speed: Infinity, stopAt: 1 }));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target, 'interact, then replay');
      const progress = (step: number, total: number) =>
        log(`step ${step} of ${total}`);
      button(target, 'Replay', () =>
        chart.replayEvents(chart.getEventLog(), { onProgress: progress }),
      );
      button(target, 'Seek to step 1', () =>
        chart.replayEvents(chart.getEventLog(), { speed: Infinity, stopAt: 1 }),
      );
    },
  },
});
