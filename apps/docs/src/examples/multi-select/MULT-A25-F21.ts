import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msMockSource } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F21',
  'Mock Data Source Utilities',
  'A mock source fails a set number of times, then succeeds, and logs the queries.',
  [],
  {
    actions: [
      [
        'Call 3 times',
        (f) =>
          (async () => {
            const m = msMockSource(['x', 'y'], { failTimes: 1 });
            const out: string[] = [];
            for (let n = 0; n < 3; n++) {
              try {
                out.push((await m.source({ query: '' })).join(''));
              } catch {
                out.push('error');
              }
            }
            return out;
          })(),
      ],
    ],
  },
);
