import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F01',
  'Dual-zone primary action & menu trigger composition',
  'The label runs the action at once; only the chevron opens the menu.',
  {
    attributes: [['label', 'Publish']],
    setup: ({ split, log }) => {
      let count = 0;
      split.primaryAction = () => log(`published ${++count}`);
    },
    code: 'let count = 0;\nsplit.primaryAction = () => log(`published ${++count}`);',
  },
);
