import {
  barChartExample,
  note,
  button,
  whenRendered,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F19',
  title: 'Render completion signal for async tests',
  description: 'Wait for rendering with `whenRendered` or the event.',
  expectedBehavior: 'The state attribute reads complete after each change.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Change and wait', async () => {\n      chart.updateBar('Jan', { sales: 80 });\n      await whenRendered(chart);\n      log(`render state: ${chart.dataset.renderState}`);\n    });\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Change and wait', async () => {
        chart.updateBar('Jan', { sales: 80 });
        await whenRendered(chart);
        log(`render state: ${chart.dataset.renderState}`);
      });
    },
  },
});
