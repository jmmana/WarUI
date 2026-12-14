import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F04',
  'Keyboard opening, closing and list navigation',
  'The input is a combobox: arrows open and move through the list, Escape closes it.',
  [],
  {
    actions: [
      [
        'ARIA state',
        (f) => {
          const i = f.shadowRoot?.querySelector('input');
          return {
            expanded: i?.getAttribute('aria-expanded'),
            active: i?.getAttribute('aria-activedescendant'),
          };
        },
      ],
    ],
  },
);
