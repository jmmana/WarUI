import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F12',
  title: 'Asynchronous validation',
  description: 'Asynchronous validation.',
  expectedBehavior:
    'The bar waits one second for the server; odd values roll back.',
  code: "  editing: { enabled: true, step: 1, validate: ({ value }) => new Promise((ok) => setTimeout(() => ok(value % 2 === 0), 1000)) }, onEvent: 'war-edit-rejected',",
  props: {
    editing: {
      enabled: true,
      step: 1,
      validate: ({ value }) =>
        new Promise((ok) => setTimeout(() => ok(value % 2 === 0), 1000)),
    },
    onEvent: 'war-edit-rejected',
  },
});
