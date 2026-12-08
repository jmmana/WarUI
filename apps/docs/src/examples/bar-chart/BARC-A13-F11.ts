import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F11',
  title: 'Validation hook',
  description: 'Validation hook.',
  expectedBehavior: 'Values above 100 are rejected with a message.',
  code: "  editing: { enabled: true, inlineEditor: true, validate: ({ value }) => value > 100 ? { reject: true, message: 'Capacity is 100' } : true },",
  props: {
    editing: {
      enabled: true,
      inlineEditor: true,
      validate: ({ value }) =>
        value > 100 ? { reject: true, message: 'Capacity is 100' } : true,
    },
  },
});
