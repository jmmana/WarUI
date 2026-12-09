import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F21',
  'Mode-switch safety and development diagnostics',
  'Switching between single and multiple at runtime keeps the element usable and each mode its own value.',
  [['default-value', 'Japan']],
  {
    actions: [
      [
        'Toggle multiple',
        (box) => {
          box.multiple = !box.multiple;
          return { multiple: box.multiple };
        },
      ],
    ],
  },
);
