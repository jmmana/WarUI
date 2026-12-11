import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F24',
  title: 'Accessible encoding exposure and forced-colors support',
  description:
    'Class labels reach names, description, table and forced-colors patterns.',
  expectedBehavior:
    'Names include the class, the description summarises the encoding, the table has Class and Emphasis columns, and forced colors keep classes apart with patterns and outlines.',
  code: "  ariaEncodingSummary: 'verbose', dataTableView: true, forcedColors: { strategy: 'both', simulate: true }",
  props: {
    data: [
      { month: 'Jan', sales: 90 },
      { month: 'Feb', sales: 50 },
      { month: 'Mar', sales: 20 },
      { month: 'Apr', sales: 70 },
    ],
    encoding: {
      bands: [
        { from: 0, to: 40, color: 'var(--war-color-danger)', label: 'Low' },
        { from: 40, color: 'var(--war-color-success)', label: 'Healthy' },
      ],
      top: { count: 1 },
    },
    ariaEncodingSummary: 'verbose',
    dataTableView: true,
    showDataTable: true,
    forcedColors: { strategy: 'both', simulate: true },
  },
});
