import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F10',
  'Search event with debounce',
  'war-search fires after search-debounce ms and respects search-min-length.',
  [
    ['search-debounce', '300'],
    ['search-min-length', '2'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Search count',
        (f) => {
          const seen: string[] = [];
          f.addEventListener('war-search', (e) =>
            seen.push((e as CustomEvent<{ query: string }>).detail.query),
          );
          return { listening: true, seen };
        },
      ],
    ],
  },
);
