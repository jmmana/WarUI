import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A05-F10',
  'Sorting and ordering of items',
  'Sorted by label with a pinned item first.',
  {
    attributes: [['sort-items', true]],
    setup: ({ drop, button }) => {
      drop.items = [
        { id: 'z', label: 'Zeta' },
        { id: 'a', label: 'Alpha' },
        { id: 'm', label: 'Mu', pinned: true },
      ];
      button('Reverse', () => {
        drop.comparer = (a, b) => b.label.localeCompare(a.label);
        void drop.show();
      });
    },
    code: "drop.items = [{ id: 'z', label: 'Zeta' }, { id: 'a', label: 'Alpha' }, { id: 'm', label: 'Mu', pinned: true }];\nbutton('Reverse', () => { drop.comparer = (a, b) => b.label.localeCompare(a.label); void drop.show(); });",
  },
);
