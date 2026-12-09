import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F09',
  title: 'Export Methods (SVG, PNG, Data)',
  description: 'Export as SVG, PNG blob or data from code.',
  expectedBehavior: 'The sizes of each output are listed.',
  code: "  series: twoSeries,\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Export', async () => log(`svg ${(await chart.toBlob('svg')).size} bytes\\ncsv:\\n${chart.toCSV()}`));\n  },",
  props: {
    series: twoSeries,
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Export', async () =>
        log(
          `svg ${(await chart.toBlob('svg')).size} bytes\ncsv:\n${chart.toCSV()}`,
        ),
      );
    },
  },
});
