import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F13',
  'Error state with manual retry',
  'A failed page keeps its error until the user retries.',
  [],
  {
    actions: [
      [
        'Fail then retry',
        (f) =>
          (async () => {
            let n = 0;
            const p = new MsPager<string>(async () => {
              if (n++ === 0) throw new Error('offline');
              return { items: ['ok'], total: 1 };
            });
            const first = await p.loadMore();
            const err = p.error?.message;
            const second = await p.retry();
            return { first, err, second, items: p.items };
          })(),
      ],
    ],
  },
);
