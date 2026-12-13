import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F13',
  'CSS shadow parts for the web component build',
  'Every internal piece is a ::part target such as base, chip, chip-remove, listbox and option.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Part count',
        (f) => ({ parts: f.shadowRoot?.querySelectorAll('[part]').length }),
      ],
    ],
  },
);
