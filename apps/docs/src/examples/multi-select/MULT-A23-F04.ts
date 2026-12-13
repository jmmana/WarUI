import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F04',
  'Tag display strategies: wrap, max rows, scroll and summary',
  'tag-overflow picks wrap, scroll or collapse; display-mode can summarize.',
  [['tag-overflow', 'scroll']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 15 }, (_, i) => `Option ${i + 1}`);
      f.value = (f.options as string[]).slice(0, 15);
    },
    actions: [
      [
        'Wrap',
        (f) => {
          f.tagOverflow = 'wrap';
        },
      ],
      [
        'Scroll',
        (f) => {
          f.tagOverflow = 'scroll';
        },
      ],
    ],
  },
);
