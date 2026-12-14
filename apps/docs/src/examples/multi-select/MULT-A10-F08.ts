import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F08',
  'Offset paging with infinite scroll',
  'Each load fetches the next page by offset until the total is reached.',
  [],
  {
    actions: [
      [
        'Load 3 pages',
        (f) =>
          (async () => {
            const ALL = Array.from({ length: 23 }, (_, n) => `Item ${n + 1}`);
            const p = new MsPager<string>(
              async ({ offset, limit }) => ({
                items: ALL.slice(offset, offset + limit),
                total: ALL.length,
              }),
              { limit: 5 },
            );
            await p.loadMore();
            await p.loadMore();
            await p.loadMore();
            return { loaded: p.items.length, total: p.total, done: p.done };
          })(),
      ],
    ],
  },
);
