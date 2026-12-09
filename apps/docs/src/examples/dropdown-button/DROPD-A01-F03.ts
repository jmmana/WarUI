import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F03',
  'Data-driven menu',
  'The menu is built from the items array and follows it.',
  {
    setup: ({ d, button }) => {
      button('Add an item', () => {
        d.items = [
          ...(d.items ?? []),
          { id: `n${d.items?.length}`, label: 'Added item' },
        ];
      });
    },
    code: "button('Add an item', () => { d.items = [...(d.items ?? []), { id: `n${d.items?.length}`, label: 'Added item' }]; });",
  },
);
