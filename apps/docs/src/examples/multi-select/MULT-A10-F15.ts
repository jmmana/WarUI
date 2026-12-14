import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsPager, msMergePages, msBackoff } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A10-F15',
  'Request timeout',
  'A request that takes too long is aborted and reported as a timeout.',
  [],
  {
    actions: [
      [
        'Hang for 50ms',
        (f) =>
          (async () => {
            const p = new MsPager<string>(
              ({ signal }) =>
                new Promise((_, rej) =>
                  signal.addEventListener('abort', () =>
                    rej(new Error('aborted')),
                  ),
                ),
              { timeoutMs: 50 },
            );
            await p.loadMore();
            return p.error?.message;
          })(),
      ],
    ],
  },
);
