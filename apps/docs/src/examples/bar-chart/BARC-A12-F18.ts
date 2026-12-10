import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F18',
  title: 'Preserve view state across levels',
  description:
    'preserveState keeps selection, legend, sort and zoom per level.',
  expectedBehavior:
    'Hide a series or select a bar, drill and come back: the state is restored.',
  code: "  drilldown: { enabled: true, preserveState: true, preserveKeys: ['selection','legend'], inheritToChildren: ['legend'] }",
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
    selectionMode: 'single',
    drilldown: {
      enabled: true,
      preserveState: true,
      preserveKeys: ['selection', 'legend'],
      inheritToChildren: ['legend'],
    },
  },
});
