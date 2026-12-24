import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F19',
  title: 'Threshold bands',
  description:
    'Bands with their own colours. With `composeStyles` the later of two overlapping bands wins and values in no band take the series colour; without it the first band wins.',
  expectedBehavior: 'Three bands: normal, warning, critical.',
  code: '  stroke: { composeStyles: true, bands: [...] },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 4,
          composeStyles: true,
          bands: [
            { to: 70000, color: 'var(--war-color-success)', label: 'Normal' },
            {
              from: 70000,
              to: 110000,
              color: 'var(--war-color-warning)',
              label: 'Warning',
            },
            {
              from: 110000,
              color: 'var(--war-color-danger)',
              label: 'Critical',
            },
          ],
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
