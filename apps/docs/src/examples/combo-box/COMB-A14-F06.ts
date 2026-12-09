import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F06',
  'Deterministic Test Mode',
  'test-mode removes debounce and animation so tests need no waiting.',
  [['test-mode', true]],
  {
    options: [],
    setup: (box) => {
      box.dataSource = ({ query }) =>
        countries.filter((n) => n.toLowerCase().includes(query.toLowerCase()));
    },
  },
);
