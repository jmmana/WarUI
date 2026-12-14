import { warMultiSelectExample } from '../../lib/multi-select-example.js';

let attempts = 0;

export default warMultiSelectExample(
  'MULT-A06-F20',
  'Lazy-Loaded Child Options',
  'loadChildren fetches a node on first expand; a failure fires load-error and retryLoadChildren tries again.',
  [],
  {
    setup: (f) => {
      attempts = 0;
      f.treeData = [{ id: 'eu', label: 'Europe' }];
      f.loadChildren = async () => {
        attempts += 1;
        if (attempts < 2) throw new Error('offline');
        return [{ id: 'de', label: 'Germany' }];
      };
    },
    actions: [
      ['Expand', async (f) => ({ ok: await f.expandNode('eu') })],
      [
        'Retry',
        async (f) => ({
          ok: await f.retryLoadChildren('eu'),
          rows: f.treeRows().length,
        }),
      ],
    ],
  },
);
