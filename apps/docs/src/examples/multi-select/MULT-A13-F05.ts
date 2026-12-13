import {
  warMultiSelectExample,
  clickOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F05',
  'Modifier-click semantics and anchor persistence',
  'Ctrl or Cmd+click toggles one option and moves the anchor; Alt+click selects only that option.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      ['Click Alpha', (f) => clickOption(f, 'Alpha')],
      [
        'Ctrl+click Charlie',
        (f) => clickOption(f, 'Charlie', { ctrlKey: true }),
      ],
      ['Shift+click Echo', (f) => clickOption(f, 'Echo', { shiftKey: true })],
      ['Alt+click Bravo', (f) => clickOption(f, 'Bravo', { altKey: true })],
    ],
  },
);
