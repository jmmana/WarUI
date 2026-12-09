import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F04',
  'Imperative Methods: open, close, focus, clear',
  'open, close, focus and clear are methods.',
  [['default-value', 'Japan']],
  {
    actions: [
      [
        'show()',
        (box) => {
          box.show();
        },
      ],
      [
        'hide()',
        (box) => {
          box.hide();
        },
      ],
      [
        'focus()',
        (box) => {
          box.focus();
        },
      ],
      [
        'clear()',
        (box) => {
          box.clear();
        },
      ],
    ],
  },
);
