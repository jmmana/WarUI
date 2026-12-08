import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F05',
  'Custom menu trigger icon slot (slot="trigger-icon") & chevron rotation',
  'Replace the chevron and choose whether it rotates while open.',
  {
    setup: ({ split, another, el }) => {
      split.append(el('span', '⌄', { slot: 'trigger-icon' }));
      const still = another({ label: 'No rotation' });
      still.rotateChevron = false;
    },
    code: "split.append(el('span', '\u2304', { slot: 'trigger-icon' }));\nconst still = another({ label: 'No rotation' });\nstill.rotateChevron = false;",
  },
);
