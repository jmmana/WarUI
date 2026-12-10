import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F17',
  'Cache invalidation and reload',
  'Invalidate drops the cache so the next load asks the server again.',
  [],
  {
    actions: [
      [
        'Invalidate',
        (f) =>
          (async () => {
            let calls = 0;
            const p = new MsPager<string>(
              async () => {
                calls++;
                return { items: ['a'], total: 1 };
              },
              { cacheTtlMs: 5000 },
            );
            await p.loadMore();
            p.invalidate();
            await p.loadMore();
            return { calls };
          })(),
      ],
    ],
  },
);
