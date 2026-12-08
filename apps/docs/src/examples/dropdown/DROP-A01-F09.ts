import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F09',
  'Custom trigger element',
  'Any element in the trigger slot opens the same list.',
  {
    setup: ({ drop, el }) => {
      drop.append(
        el('a', 'A link that opens the menu', {
          slot: 'trigger',
          href: '#menu',
        }),
      );
    },
    code: "drop.append(el('a', 'A link that opens the menu', { slot: 'trigger', href: '#menu' }));",
  },
);
