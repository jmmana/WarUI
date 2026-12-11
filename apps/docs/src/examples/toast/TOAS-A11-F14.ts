import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F14',
  title: 'Non-blocking scheduling and main-thread yielding',
  description: 'Work runs in short slices.',
  expectedBehavior:
    'The work is split into slices of the budget; the page stays responsive, and the yield count is reported.',
  controls: [text('budget', 'budgetMs', '8')],
  code: 'await runInChunks(items, work, { budgetMs: 8 });',
  run({ toast, button, log, values }) {
    button('Process 5000 items', async () => {
      const { runInChunks } = await import('@warlockcode/warui');
      const items = Array.from({ length: 5000 }, (_, i) => i);
      let sum = 0;
      const yields = await runInChunks(
        items,
        (n) => {
          for (let k = 0; k < 2000; k += 1) sum += Math.sqrt(n + k);
        },
        { budgetMs: Number(values.budget) },
      );
      log(`done, yielded ${yields} times (sum ${Math.round(sum)})`);
    });
    button('Prove input is still handled', () =>
      toast('Handled between slices', { duration: 1500 }),
    );
  },
});
