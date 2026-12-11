import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F09',
  title: 'Animated drill transitions',
  description: 'drilldown.transition.type picks how the next level appears.',
  expectedBehavior:
    'Expand grows the children, slide and fade move or cross-fade them, none swaps instantly. Drill up plays a fade.',
  code: "  drilldown: { enabled: true, transition: { type: 'slide' } }",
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
    drilldown: { enabled: true, transition: { type: 'slide', duration: 400 } },
  },
});
