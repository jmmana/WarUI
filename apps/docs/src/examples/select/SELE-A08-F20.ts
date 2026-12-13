import { selectCreateWithRollback } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F20',
  'Optimistic vs pessimistic creation',
  'Optimistic selects at once; pessimistic waits for the server.',
  {
    attributes: [['label', 'Optimistic vs pessimistic creation']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        const log: string[] = [];
        for (const mode of ['optimistic', 'pessimistic'] as const) {
          await selectCreateWithRollback(
            'x',
            async (t) => t,
            mode,
            (s) => {
              if (log.length % 2 === 0)
                log.push(`${mode} first state selected=${s.selected.length}`);
            },
          );
          log.push('done');
        }
        return log.join(' | ');
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
