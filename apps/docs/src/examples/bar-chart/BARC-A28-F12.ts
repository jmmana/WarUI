import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F12',
  title: 'Keyboard interaction test harness',
  description: 'Drive the keyboard and assert the focused bar.',
  expectedBehavior: 'Each step reports the focused bar.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Run keyboard script', () => {\n      chart.focusBar('Jan');\n      const seen: string[] = [];\n      for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) {\n        chart.shadowRoot!.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));\n        seen.push(`${key}: ${chart.shadowRoot!.activeElement!.getAttribute('aria-label')}`);\n      }\n      log(seen.join('\\n'));\n    });\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Run keyboard script', () => {
        chart.focusBar('Jan');
        const seen: string[] = [];
        for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) {
          chart.shadowRoot!.activeElement!.dispatchEvent(
            new KeyboardEvent('keydown', { key, bubbles: true }),
          );
          seen.push(
            `${key}: ${chart.shadowRoot!.activeElement!.getAttribute('aria-label')}`,
          );
        }
        log(seen.join('\n'));
      });
    },
  },
});
