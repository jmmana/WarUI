import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F10',
  'Custom filter predicate',
  'A predicate keeps the countries whose name ends with the typed text: type an.',
  [],
  {
    setup: (box) => {
      box.filterPredicate = (option, query) =>
        String(option).toLowerCase().endsWith(query.toLowerCase());
    },
  },
);
