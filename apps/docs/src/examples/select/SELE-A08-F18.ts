import { selectCreateWithRollback } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F18',
  'Async creation failure, rollback and retry',
  'A rejected creation leaves no phantom value; retry works.',
  {
    attributes: [['label', 'Async creation failure, rollback and retry']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        let n = 0;
        const make = async (t: string) => {
          n += 1;
          if (n === 1) throw new Error('network');
          return t;
        };
        const first = await selectCreateWithRollback('tag', make, 'optimistic');
        const second = await first.retry();
        return `${first.status} (${first.error}) then ${second.status}: ${second.selected}`;
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
