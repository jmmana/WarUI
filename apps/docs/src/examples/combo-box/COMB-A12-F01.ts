import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F01',
  'Core Props and Value Binding',
  'Bind value, label, placeholder and disabled as plain properties.',
  [
    ['placeholder', 'Pick one'],
    ['default-value', 'Japan'],
  ],
  {
    actions: [
      [
        'Set Mexico',
        (box) => {
          box.value = 'Mexico';
          return box.value;
        },
      ],
      [
        'Toggle disabled',
        (box) => {
          box.disabled = !box.disabled;
          return { disabled: box.disabled };
        },
      ],
    ],
  },
);
