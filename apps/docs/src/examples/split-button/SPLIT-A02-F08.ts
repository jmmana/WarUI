import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F08',
  'Match menu width or min-width to split control (matchWidth)',
  'The menu can match the width of the control or use it as a minimum.',
  {
    setup: ({ split, another }) => {
      split.label = 'A rather long primary action label';
      split.matchWidth = true;
      const minimum = another({ label: 'Minimum width of the control' });
      minimum.minMatchWidth = true;
    },
    code: "split.label = 'A rather long primary action label';\nsplit.matchWidth = true;\nconst minimum = another({ label: 'Minimum width of the control' });\nminimum.minMatchWidth = true;",
  },
);
