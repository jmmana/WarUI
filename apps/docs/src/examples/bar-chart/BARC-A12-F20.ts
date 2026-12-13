import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F20',
  title: 'Drill into stacked and grouped segments',
  description:
    "drilldown.target 'segment' drills the clicked segment, scoped to its series.",
  expectedBehavior:
    "Click a segment: the crumb reads 'Q2 · Hardware' and children use the series colour. In category mode the whole stack drills.",
  code: "  layout: 'stacked', drilldown: { enabled: true, target: 'segment' }",
  props: {
    data: [
      {
        month: 'Q2',
        hardware: 30,
        software: 20,
        children: {
          hardware: [
            { month: 'Laptops', hardware: 18 },
            { month: 'Phones', hardware: 12 },
          ],
          software: [{ month: 'SaaS', software: 20 }],
        },
      },
      {
        month: 'Q3',
        hardware: 25,
        software: 35,
        children: {
          hardware: [{ month: 'Servers', hardware: 25 }],
          software: [{ month: 'Support', software: 35 }],
        },
      },
    ],
    series: [
      { key: 'hardware', label: 'Hardware' },
      { key: 'software', label: 'Software' },
    ],
    layout: 'stacked',
    drilldown: { enabled: true, target: 'segment' },
  },
});
