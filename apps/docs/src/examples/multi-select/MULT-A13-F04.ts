import {
  warMultiSelectExample,
  clickOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F04',
  'Shift-click range selection',
  'Shift+click selects every enabled option between the anchor and the clicked option.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      ['Click Bravo', (f) => clickOption(f, 'Bravo')],
      ['Shift+click Delta', (f) => clickOption(f, 'Delta', { shiftKey: true })],
    ],
  },
);
