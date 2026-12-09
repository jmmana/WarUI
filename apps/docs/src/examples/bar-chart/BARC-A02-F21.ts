import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F21',
  title: 'Legend and layout recalculation',
  description: 'Hidden series give up their room.',
  expectedBehavior:
    'Costs starts hidden; sales bars are wide. Click it to bring it back.',
  code: "  series: [{ key: 'sales', label: 'Sales' }, { key: 'costs', label: 'Costs', visible: false }], legend: true,",
  props: {
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs', visible: false },
    ],
    legend: true,
  },
});
