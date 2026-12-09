import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F08',
  title: 'Typed Event System with Cancellable Before-Events',
  description: '`on`, `once` and `off`, with cancellable events.',
  expectedBehavior: 'With cancel on, a click does not select.',
  code: "  selectionMode: 'multiple',\n  setup: (chart, target) => {\n    const log = note(target);\n    let cancel = false;\n    chart.on('bar-click', (event) => {\n      if (cancel) event.preventDefault();\n      log(`bar-click${cancel ? ' cancelled' : ''}`);\n    });\n    chart.once('selection-change', () => log('first selection (once)'));\n    button(target, 'Toggle cancel', () => (cancel = !cancel));\n  },",
  props: {
    selectionMode: 'multiple',
    setup: (chart, target) => {
      const log = note(target);
      let cancel = false;
      chart.on('bar-click', (event) => {
        if (cancel) event.preventDefault();
        log(`bar-click${cancel ? ' cancelled' : ''}`);
      });
      chart.once('selection-change', () => log('first selection (once)'));
      button(target, 'Toggle cancel', () => (cancel = !cancel));
    },
  },
});
