import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F10',
  'Open/close animation & instant reduced-motion / test-mode transition',
  'The menu fades in; animated off or reduced motion makes it instant.',
  {
    setup: ({ split, another }) => {
      split.duration = 600;
      const instant = another({ label: 'animated="false"' });
      instant.animated = false;
    },
    code: 'split.duration = 600;\nconst instant = another({ label: \'animated="false"\' });\ninstant.animated = false;',
  },
);
