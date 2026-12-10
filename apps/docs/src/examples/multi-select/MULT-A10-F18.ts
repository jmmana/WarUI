import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F18',
  'Stale-while-revalidate',
  'Old items show at once while a fresh load replaces them in the background.',
  [],
  {
    actions: [
      [
        'Revalidate',
        (f) =>
          (async () => {
            let v = 1;
            const p = new MsPager<string>(async () => ({
              items: [`v${v++}`],
              total: 1,
            }));
            await p.loadMore();
            const r = p.staleWhileRevalidate();
            return { stale: r.stale, fresh: await r.fresh };
          })(),
      ],
    ],
  },
);
