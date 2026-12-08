import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F11',
  'Pseudo-locale and layout testing',
  'Built-in strings expand and are marked.',
  {
    attributes: [['pseudo-locale', true]],
    setup: ({ drop }) => {
      drop.items = [];
    },
    code: 'drop.items = [];',
  },
);
