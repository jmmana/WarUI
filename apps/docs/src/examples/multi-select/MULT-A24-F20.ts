import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F20',
  'Timeouts, offline detection and backoff',
  'request-timeout-ms rejects a request that hangs.',
  [['request-timeout-ms', '1500']],
  {
    setup: (f) => {
      f.dataSource = () => new Promise(() => {});
    },
    actions: [
      [
        'Search',
        (f) => {
          f.setSearchQuery('x', { immediate: true, openOnQuery: true });
          return { timeoutMs: f.requestTimeoutMs };
        },
      ],
    ],
  },
);
