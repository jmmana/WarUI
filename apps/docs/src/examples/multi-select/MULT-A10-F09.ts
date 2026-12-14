import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F09',
  'Cursor-based paging',
  'The server returns a cursor that the next request sends back.',
  [],
  {
    actions: [
      [
        'Walk cursors',
        (f) =>
          (async () => {
            const seen: unknown[] = [];
            const p = new MsPager<number>(
              async ({ cursor }) => {
                seen.push(cursor);
                const n = Number(cursor ?? 0);
                // The total tells the pager when the last cursor was served.
                return {
                  items: [n, n + 1],
                  total: 6,
                  next: n < 4 ? n + 2 : undefined,
                };
              },
              { limit: 2 },
            );
            while (await p.loadMore()) {
              /* keep going */
            }
            return { seen, items: p.items };
          })(),
      ],
    ],
  },
);
