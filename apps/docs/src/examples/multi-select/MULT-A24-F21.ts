import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F21',
  'Remote response validation guard',
  'validateResponse refuses a response of the wrong shape before it reaches the list.',
  [],
  {
    setup: (f) => {
      f.validateResponse = (r) => Array.isArray(r);
      f.dataSource = () => Promise.resolve('<html>not json</html>' as never);
    },
    actions: [
      [
        'Search',
        (f) => {
          const seen: unknown[] = [];
          f.addEventListener('war-data-warning', (e) =>
            seen.push((e as CustomEvent).detail),
          );
          f.setSearchQuery('x', { immediate: true, openOnQuery: true });
          return { listening: true };
        },
      ],
    ],
  },
);
