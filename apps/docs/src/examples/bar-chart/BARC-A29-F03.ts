import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F03',
  title: 'Zero Telemetry by Default',
  description: 'The chart sends nothing anywhere.',
  expectedBehavior:
    'After interacting, the count of network requests made since load stays at zero.',
  code: "  series: twoSeries, toolbar: true, setup: (_, target) => {\n    const log = note(target);\n    const since = performance.now();\n    button(target, 'Count requests', () => log(`${performance.getEntriesByType('resource').filter((e) => e.startTime > since && /^(fetch|xmlhttprequest|beacon)$/.test((e as PerformanceResourceTiming).initiatorType)).length} fetch, XHR or beacon requests`));\n  },",
  props: {
    series: twoSeries,
    toolbar: true,
    setup: (_, target) => {
      const log = note(target);
      const since = performance.now();
      button(target, 'Count requests', () =>
        log(
          `${performance.getEntriesByType('resource').filter((e) => e.startTime > since && /^(fetch|xmlhttprequest|beacon)$/.test((e as PerformanceResourceTiming).initiatorType)).length} fetch, XHR or beacon requests`,
        ),
      );
    },
  },
});
