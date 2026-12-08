import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F07',
  'Menu max-height & smooth vertical scrolling for long item lists',
  'A long list is capped and scrolls.',
  {
    setup: ({ split }) => {
      split.items = Array.from({ length: 40 }, (_, i) => ({
        id: `row-${i}`,
        label: `Action ${i + 1}`,
      }));
      split.maxHeight = 220;
    },
    code: 'split.items = Array.from({ length: 40 }, (_, i) => ({ id: `row-${i}`, label: `Action ${i + 1}` }));\nsplit.maxHeight = 220;',
  },
);
