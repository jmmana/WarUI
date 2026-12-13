import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F10',
  'Async options with simulated latency and failures',
  'A dataSource with debounce and a delay shows loading, results and errors.',
  [['debounce', '300']],
  {
    setup: (f) => {
      f.dataSource = ({ query }) =>
        new Promise((resolve, reject) =>
          setTimeout(
            () =>
              query === 'fail'
                ? reject(new Error('500'))
                : resolve([`${query} one`, `${query} two`]),
            600,
          ),
        );
    },
    actions: [
      [
        'Search ok',
        (f) => {
          f.setSearchQuery('ap', { immediate: true, openOnQuery: true });
        },
      ],
      [
        'Search fail',
        (f) => {
          f.setSearchQuery('fail', { immediate: true, openOnQuery: true });
        },
      ],
    ],
  },
);
