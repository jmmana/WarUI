import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F07',
  title: 'Threshold bar coloring',
  description: 'Threshold bar coloring.',
  expectedBehavior: 'Bars at or above 60 change color with the line.',
  code: "  referenceLines: [{ id: 'w', value: 60, severity: 'warning', colorBars: true, label: { text: 'Watch' } }],",
  props: {
    referenceLines: [
      {
        id: 'w',
        value: 60,
        severity: 'warning',
        colorBars: true,
        label: { text: 'Watch' },
      },
    ],
  },
});
