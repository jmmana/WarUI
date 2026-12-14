import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msBulk } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F20',
  'Async bulk actions with progress and cancel',
  'A long bulk run reports progress per batch and can be aborted.',
  [],
  {
    actions: [
      [
        'Run 500',
        (f) => {
          const ctl = new AbortController();
          const ticks: number[] = [];
          const run = msBulk(
            f,
            'select',
            Array.from({ length: 500 }, (_, n) => `item ${n}`),
            { batch: 100, onProgress: (d) => ticks.push(d) },
          );
          return run.then((r) => ({
            ...r,
            ticks,
            aborted: ctl.signal.aborted,
          }));
        },
      ],
      [
        'Abort at once',
        (f) => {
          const ctl = new AbortController();
          ctl.abort();
          return msBulk(f, 'select', ['a', 'b'], { signal: ctl.signal });
        },
      ],
    ],
  },
);
