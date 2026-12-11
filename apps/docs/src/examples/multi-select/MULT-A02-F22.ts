import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F22',
  'Incremental append with identity merge',
  'appendOptions merges a page by key, updating known entries.',
  [],
  {
    setup: (f) => {
      f.optionKey = 'value';
      f.options = [{ value: 'a', label: 'Alpha' }];
    },
    actions: [
      [
        'Load more',
        (f) => {
          f.appendOptions([
            { value: 'a', label: 'Alpha 2' },
            { value: 'b', label: 'Beta' },
          ]);
          return { count: (f.options as unknown[]).length };
        },
      ],
    ],
  },
);
