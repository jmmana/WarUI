import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F11',
  'Programmatic active option navigation',
  'moveActive steps the highlight, skipping disabled options.',
  [['loop', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.options = [
        { value: 1, label: 'One' },
        { value: 2, label: 'Two', disabled: true },
        { value: 3, label: 'Three' },
      ];
      f.valueField = 'value';
      f.textField = 'label';
      f.disabledField = 'disabled';
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
      [
        'Next',
        (f) => ({ active: f.moveActive(1), label: f.getActiveOption() }),
      ],
      [
        'Previous',
        (f) => ({ active: f.moveActive(-1), label: f.getActiveOption() }),
      ],
    ],
  },
);
