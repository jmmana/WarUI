import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F16',
  'Extensible Keyboard Command Map',
  'Ctrl+K opens the list and Ctrl+Backspace clears the field.',
  [['default-value', 'Japan']],
  {
    setup: (box) => {
      box.keyBindings = { 'ctrl+k': 'open', 'ctrl+backspace': 'clear' };
    },
  },
);
