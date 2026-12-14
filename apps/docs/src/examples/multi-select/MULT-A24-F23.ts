import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F23',
  'Validated user-created options (tagging)',
  'checkCreate normalizes text and applies validateCreate before an option is created.',
  [['allow-create', true]],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.validateCreate = (t) => (t.length > 8 ? false : t);
    },
    actions: [
      ['Valid', (f) => ({ text: f.checkCreate('Mango') ?? null })],
      [
        'Too long',
        (f) => ({ text: f.checkCreate('Mango and Papaya') ?? null }),
      ],
      ['Zero-width', (f) => ({ text: f.checkCreate('Ki​wi') ?? null })],
    ],
  },
);
