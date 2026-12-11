import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F16',
  title: 'Axis and scale domain transitions',
  description:
    'When the data changes the axis domain eases to its new extent together with the bars.',
  expectedBehavior:
    'Ticks fade in and bars rescale; animation.axis.enabled false switches it off.',
  code: '  animation: { axis: { enabled: true, duration: 500 } }, valueAxis: { domain: undefined },',
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    animation: { axis: { enabled: true, duration: 500 } },
    buttons: [
      [
        'Large values',
        (c: { data: unknown }) =>
          (c.data = [
            { month: 'Jan', sales: 420 },
            { month: 'Feb', sales: 780 },
          ]),
      ],
      [
        'Small values',
        (c: { data: unknown }) =>
          (c.data = [
            { month: 'Jan', sales: 42 },
            { month: 'Feb', sales: 78 },
          ]),
      ],
    ],
  },
});
