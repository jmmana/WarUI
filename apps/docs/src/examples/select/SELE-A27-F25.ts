import { selectBudget } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F25',
  'Performance budget tests',
  'Median of five runs against a budget.',
  {
    attributes: [['label', 'Performance budget tests']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const run = () => {
          const t = performance.now();
          Array.from({ length: 1000 }, (_, i) => `Option ${i}`).filter((o) =>
            o.includes('9'),
          );
          return performance.now() - t;
        };
        return JSON.stringify(selectBudget(run, 50));
      })(),
  },
);
