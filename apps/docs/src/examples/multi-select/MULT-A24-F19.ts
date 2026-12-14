import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F19',
  'Graceful degradation on remote load failure',
  'A failing dataSource shows the error text and keeps the selection.',
  [['error-text', 'Could not load']],
  {
    setup: (f) => {
      f.value = ['Apple'];
      f.dataSource = () => Promise.reject(new Error('500'));
    },
    actions: [
      [
        'Search',
        (f) => {
          f.setSearchQuery('x', { immediate: true, openOnQuery: true });
          return { value: f.value };
        },
      ],
    ],
  },
);
