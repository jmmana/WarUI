import { barChartExample, twin } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F18',
  title: 'Synchronized Hover Across Charts',
  description: 'Charts in one `linkGroup` share hover.',
  expectedBehavior: 'Hovering a category highlights it in the other chart.',
  code: "  linkGroup: 'sync-demo',\n  setup: (_, target) => { twin(target, { linkGroup: 'sync-demo', valueKey: 'costs' }); },",
  props: {
    linkGroup: 'sync-demo',
    setup: (_, target) => {
      twin(target, { linkGroup: 'sync-demo', valueKey: 'costs' });
    },
  },
});
