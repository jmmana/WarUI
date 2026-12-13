import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F12',
  'IME-safe Enter, Tab and Backspace handling',
  'Keys pressed while a composition is open never select, create or remove tags.',
  [['allow-create', true]],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.value = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [['Value', (f) => ({ value: f.value })]],
  },
);
