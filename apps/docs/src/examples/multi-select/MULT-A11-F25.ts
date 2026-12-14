import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F25',
  'Scale stress-test playground',
  'A scripted scenario times each step against a budget.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 100000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Run scenario',
        async (f) => {
          const steps: { step: string; ms: number }[] = [];
          const time = async (step: string, run: () => unknown) => {
            const t = performance.now();
            await run();
            steps.push({ step, ms: Math.round(performance.now() - t) });
          };
          await time('filter', () => f.filterOffThread('99'));
          await time('select', () => f.selectRange(0, 999));
          await time('lookup', () => f.isSelected('Item 000001'));
          return { steps };
        },
      ],
    ],
  },
);
