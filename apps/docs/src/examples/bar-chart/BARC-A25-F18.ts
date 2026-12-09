import {
  barChartExample,
  twoSeries,
  note,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F18',
  title: 'Typed State Change Events',
  description: 'Changes arrive as typed events.',
  expectedBehavior:
    'Each interaction logs events such as `hidden-change` with their payload.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple', stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target, 'no events yet');\n    const lines: string[] = [];\n    chart.addEventListener('war-state-change', (event) => {\n      for (const e of (event as CustomEvent).detail.events) lines.push(`${e.type} ${JSON.stringify(e.payload)}`);\n      log(lines.slice(-5).join('\\n'));\n    });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target, 'no events yet');
      const lines: string[] = [];
      chart.addEventListener('war-state-change', (event) => {
        for (const e of (event as CustomEvent).detail.events)
          lines.push(`${e.type} ${JSON.stringify(e.payload)}`);
        log(lines.slice(-5).join('\n'));
      });
    },
  },
});
