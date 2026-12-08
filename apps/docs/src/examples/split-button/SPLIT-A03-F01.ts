import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F01',
  'Appearance variants (solid, outline, soft, ghost)',
  'Solid, outline, soft and ghost appearances.',
  {
    setup: ({ split, another }) => {
      split.label = 'solid';
      for (const appearance of ['outline', 'soft', 'ghost'])
        another({ appearance, label: appearance });
    },
    code: "split.label = 'solid';\nfor (const appearance of ['outline', 'soft', 'ghost']) another({ appearance, label: appearance });",
  },
);
