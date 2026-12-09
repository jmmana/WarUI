import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F12',
  'Empty State Template',
  'Type nonsense to see the custom empty state.',
  [],
  {
    setup: (box) => {
      box.emptyTemplate = (query) =>
        `Nothing matches "${query}". Try a shorter word.`;
    },
  },
);
