import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F03',
  'Size presets (xs, sm, md, lg, xl) with proportional trigger & icon sizing',
  'Five sizes scale the label, padding and menu button together.',
  {
    setup: ({ split, another }) => {
      split.label = 'md';
      for (const size of ['xs', 'sm', 'lg', 'xl'])
        another({ 'control-size': size, label: size });
    },
    code: "split.label = 'md';\nfor (const size of ['xs', 'sm', 'lg', 'xl']) another({ 'control-size': size, label: size });",
  },
);
