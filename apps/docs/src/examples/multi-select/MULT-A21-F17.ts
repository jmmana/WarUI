import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F17',
  'Async options loading parity across adapters',
  'dataSource with debounce and an abort signal behaves the same in every adapter.',
  [['debounce', '200']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.dataSource = ({ query }) =>
        Promise.resolve([`${query} one`, `${query} two`]);
    },
    actions: [
      [
        'Type',
        (f) => {
          f.setSearchQuery('ab', { immediate: true });
        },
      ],
    ],
  },
);
