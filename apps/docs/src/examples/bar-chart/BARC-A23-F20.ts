import {
  barChartExample,
  note,
  button,
  days,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F20',
  title: 'Unified Action Events and Cancellable Hooks',
  description:
    'Every action has a cancellable before-event that can wait for a promise.',
  expectedBehavior:
    'With cancel on, the action does not run; with confirm on, it waits for your answer.',
  code: "  data: days, toolbar: true,\n  setup: (chart, target) => {\n    let mode = 'allow';\n    const log = note(target, 'Actions are allowed');\n    for (const next of ['allow', 'cancel', 'confirm']) button(target, next, () => log(`Mode: ${(mode = next)}`));\n    chart.addEventListener('war-before-toolbar-action', (event) => {\n      const { id, source, waitUntil } = (event as CustomEvent).detail;\n      if (mode === 'cancel') event.preventDefault();\n      if (mode === 'confirm') waitUntil(Promise.resolve(window.confirm(`Run ${id}?`)));\n      log(`before ${id} from ${source}`);\n    });\n  },",
  props: {
    data: days,
    toolbar: true,
    setup: (chart, target) => {
      let mode = 'allow';
      const log = note(target, 'Actions are allowed');
      for (const next of ['allow', 'cancel', 'confirm'])
        button(target, next, () => log(`Mode: ${(mode = next)}`));
      chart.addEventListener('war-before-toolbar-action', (event) => {
        const { id, source, waitUntil } = (event as CustomEvent).detail;
        if (mode === 'cancel') event.preventDefault();
        if (mode === 'confirm')
          waitUntil(Promise.resolve(window.confirm(`Run ${id}?`)));
        log(`before ${id} from ${source}`);
      });
    },
  },
});
