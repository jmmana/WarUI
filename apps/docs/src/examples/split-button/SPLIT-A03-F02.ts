import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F02',
  'Semantic color tones (primary, neutral, success, warning, danger)',
  'Five semantic colors.',
  {
    setup: ({ split, another }) => {
      split.label = 'primary';
      for (const color of ['neutral', 'success', 'warning', 'danger'])
        another({ color, label: color });
    },
    code: "split.label = 'primary';\nfor (const color of ['neutral', 'success', 'warning', 'danger']) another({ color, label: color });",
  },
);
