import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F27',
  title: 'Save and restore series state',
  description: 'Visibility, order and axes as JSON.',
  expectedBehavior: 'Restore applies the saved state.',
  code: '  const saved = chart.getState(); chart.setState(saved);',
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      let saved = chart.getState();
      const out = note(target);
      button(target, 'Hide cost and save', () => {
        chart.hideSeries('cost');
        saved = chart.getState();
        out(JSON.stringify(saved));
      });
      button(target, 'Show all', () => chart.setState({ hidden: [] }));
      button(target, 'Restore', () => chart.setState(saved));
    },
  },
});
