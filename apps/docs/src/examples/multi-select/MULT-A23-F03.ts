import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F03',
  'Responsive tag collapsing with +N indicator',
  'tag-overflow collapse shows fewer chips and a +N summary.',
  [
    ['tag-overflow', 'collapse'],
    ['max-tag-count', '3'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 12 }, (_, i) => `Option ${i + 1}`);
      f.value = (f.options as string[]).slice(0, 10);
    },
    actions: [
      [
        'Wrap',
        (f) => {
          f.tagOverflow = 'wrap';
        },
      ],
      [
        'Collapse',
        (f) => {
          f.tagOverflow = 'collapse';
        },
      ],
    ],
  },
);
