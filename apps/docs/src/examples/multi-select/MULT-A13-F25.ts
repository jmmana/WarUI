import {
  warMultiSelectExample,
  clickOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F25',
  'Disabled, readonly and loading states under pointer input',
  'Disabled options and readonly or disabled controls ignore every pointer gesture.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.disabledField = 'disabled';
      f.options = [
        { label: 'Alpha', value: 'Alpha', disabled: true },
        { label: 'Bravo', value: 'Bravo' },
      ];
      f.show();
    },
    actions: [
      ['Click disabled Alpha', (f) => clickOption(f, 'Alpha')],
      [
        'Set readonly and click Bravo',
        (f) => {
          f.readonly = true;
          return clickOption(f, 'Bravo');
        },
      ],
    ],
  },
);
