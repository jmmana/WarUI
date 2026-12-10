import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F10',
  title: 'Transition timing and reduced motion',
  description:
    'Duration, easing, stagger and respectReducedMotion tune the swap.',
  expectedBehavior:
    'Children enter 40 ms apart over 500 ms; reduced motion is honoured unless overridden.',
  code: "  drilldown: { enabled: true, transition: { duration: 500, easing: 'ease-in-out', stagger: 40, respectReducedMotion: true } }",
  props: {
    data: [
      {
        month: 'Europe',
        sales: 90,
        children: [
          { month: 'Spain', sales: 50 },
          { month: 'France', sales: 40 },
        ],
      },
      {
        month: 'Asia',
        sales: 60,
        children: [
          { month: 'Japan', sales: 35 },
          { month: 'India', sales: 25 },
        ],
      },
    ],
    drilldown: {
      enabled: true,
      transition: {
        duration: 500,
        easing: 'ease-in-out',
        stagger: 40,
        respectReducedMotion: true,
      },
    },
  },
});
