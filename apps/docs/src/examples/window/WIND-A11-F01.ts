import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F01',
  title: 'Rendering cost',
  description:
    'Property changes are batched into one render and timings are measured against a budget.',
  expected: 'Apply 100 changes and read the render count and time.',
  setup: ({ win, button, log }) => {
    button('100 changes', async () => {
      await win.updateComplete;
      const before = win.diagnostics().renders;
      const start = performance.now();
      for (let i = 0; i < 100; i++) win.heading = `Update ${i}`;
      await win.updateComplete;
      log(
        `${win.diagnostics().renders - before} render(s) in ${(performance.now() - start).toFixed(1)} ms, budget ${win.renderBudget} ms`,
      );
    });
  },
});
