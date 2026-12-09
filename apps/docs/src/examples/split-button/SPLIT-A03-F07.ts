import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F07',
  'Corner radius / shape presets (default, pill, sharp)',
  'Default, pill and sharp corners.',
  {
    setup: ({ split, another }) => {
      split.label = 'rounded';
      another({ shape: 'pill', label: 'pill' });
      another({ shape: 'square', label: 'square' });
    },
    code: "split.label = 'rounded';\nanother({ shape: 'pill', label: 'pill' });\nanother({ shape: 'square', label: 'square' });",
  },
);
