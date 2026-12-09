import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F05',
  title: 'No Browser Storage Persistence by Default',
  description: 'Nothing is stored unless you set `persistKey`.',
  expectedBehavior:
    'The browser storage count does not change when you interact.',
  code: "  series: twoSeries, legend: true,\n  setup: (_, target) => {\n    const log = note(target);\n    const before = localStorage.length + sessionStorage.length;\n    button(target, 'Check storage', () => log(`new storage entries: ${localStorage.length + sessionStorage.length - before}`));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (_, target) => {
      const log = note(target);
      const before = localStorage.length + sessionStorage.length;
      button(target, 'Check storage', () =>
        log(
          `new storage entries: ${localStorage.length + sessionStorage.length - before}`,
        ),
      );
    },
  },
});
