import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F10',
  'Batched overflow measurement (+N more)',
  'max-tag-count collapses the tags that do not fit into +N.',
  [['max-tag-count', '3']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
      f.value = (f.options as string[]).slice(0, 8);
    },
    actions: [
      [
        'Max 5',
        (f) => {
          f.maxTagCount = 5;
        },
      ],
    ],
  },
);
