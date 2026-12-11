import {
  warMultiSelectExample,
  clickOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F19',
  'High-contrast and forced-colors mode',
  'Under forced-colors the active option is outlined and selected options are underlined, so state never depends on colour alone.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.show();
    },
    actions: [['Select Banana', (f) => clickOption(f, 'Banana')]],
  },
);
