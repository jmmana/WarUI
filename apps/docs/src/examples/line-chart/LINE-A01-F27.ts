import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F27',
  title: 'Model snapshot',
  description:
    'Read the normalized model as JSON or CSV, or download the data table as CSV or XLSX.',
  expectedBehavior:
    'CSV shows the text of what is drawn. The download buttons save the visible series; XLSX keeps numbers as numbers and ISO categories as dates.',
  code: '  chart.toCsv()\n  await chart.exportCsv({ bom: true })\n  await chart.exportXlsx()',
  props: {
    setup: (chart, target) => {
      const out = note(target);
      button(target, 'CSV', () => out(chart.toCsv()));
      button(target, 'JSON', () => out(chart.toJSON()));
      button(target, 'Download CSV', () => chart.exportCsv({ bom: true }));
      button(target, 'Download XLSX', () => chart.exportXlsx());
    },
  },
});
