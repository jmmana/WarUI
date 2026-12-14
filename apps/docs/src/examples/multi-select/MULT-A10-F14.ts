import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F14',
  'Automatic retries with backoff',
  'Failed loads retry with doubling delays before the error is shown.',
  [],
  {
    actions: [
      [
        'Retry 3 times',
        (f) =>
          (async () => {
            const waits: number[] = [];
            let n = 0;
            const p = new MsPager<string>(
              async () => {
                if (n++ < 3) throw new Error('flaky');
                return { items: ['ok'] };
              },
              {
                retries: 3,
                backoffMs: 100,
                sleep: (ms) => Promise.resolve(void waits.push(ms)),
              },
            );
            await p.loadMore();
            return { waits, attempts: p.attempts, items: p.items };
          })(),
      ],
      ['Delays', (f) => [0, 1, 2, 3].map((n) => msBackoff(n, 100))],
    ],
  },
);
