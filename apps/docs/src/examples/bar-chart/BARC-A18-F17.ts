import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F17',
  title: 'Legend, tooltip and toolbar mirroring with logical placement',
  description: "'start' and 'end' positions flip with the reading direction.",
  expectedBehavior:
    'Switch textDirection to rtl: the legend and toolbar move to the other side. Physical left/right never mirror.',
  code: "  textDirection: 'rtl', legend: { position: 'end' }, toolbar: { position: 'start', items: ['png','csv'] }, tooltip: { placement: 'end' }",
  props: {
    data: [
      { month: 'Jan', sales: 40, costs: 20 },
      { month: 'Feb', sales: 80, costs: 30 },
      { month: 'Mar', sales: 60, costs: 50 },
    ],
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    textDirection: 'rtl',
    legend: { position: 'end', align: 'center' },
    toolbar: { position: 'start', items: ['png', 'csv'] },
    tooltip: { placement: 'end' },
  },
});
