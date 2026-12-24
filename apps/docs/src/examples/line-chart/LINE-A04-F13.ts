import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F13',
  title: 'Threshold fill',
  description:
    'One colour above a value, another below. Colour is not the only cue: a pattern can mark the months below the threshold, and a number threshold writes "above" or "below" in the tooltip.',
  expectedBehavior: 'The fill colour flips at 90 000.',
  code: "  area: { threshold: 90000 }, negativeStrokeColor: 'var(--war-color-danger)',",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        area: {
          threshold: 90000,
          opacity: 0.5,
          positiveColor: 'var(--war-color-success)',
          negativeColor: 'var(--war-color-danger)',
        },
        negativeStrokeColor: 'var(--war-color-danger)',
      },
    ],
    setup: (chart, target) => {
      button(target, 'Pattern below threshold', () => {
        const [net] = chart.series!;
        const zones = net!.zones?.length
          ? []
          : [{ xRange: ['Jan', 'Mar'], pattern: 'hatch' }];
        chart.series = [{ ...net, zones }] as typeof chart.series;
      });
    },
  },
});
