import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A20-F07',
  'Get selected option objects',
  'selectedValues returns the current selection on demand.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  {
    options: people,
    setup: (f) => {
      f.value = ['ada', 'frida'];
    },
    actions: [['selectedValues', (f) => f.selectedValues]],
  },
);
