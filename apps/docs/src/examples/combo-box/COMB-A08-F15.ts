import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F15',
  'Loading State for Options and Initial Value',
  'While options load the field says so; the preset value appears once they arrive.',
  [
    ['default-value', 'Japan'],
    ['loading', true],
  ],
  {
    options: [],
    setup: (box) => {
      setTimeout(() => {
        box.options = countries;
        box.loading = false;
      }, 1200);
    },
  },
);
