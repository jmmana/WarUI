import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F16',
  'Result caching',
  'The same page is served from the cache inside its time to live.',
  [],
  {
    actions: [
      [
        'Load twice',
        (f) =>
          (async () => {
            let calls = 0;
            const mk = () =>
              new MsPager<string>(
                async () => {
                  calls++;
                  return { items: ['a'], total: 1 };
                },
                { cacheTtlMs: 5000 },
              );
            const p = mk();
            await p.loadMore();
            p.reset();
            await p.loadMore();
            return { calls };
          })(),
      ],
    ],
  },
);
