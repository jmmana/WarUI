import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F08',
  'Tooltips and hover content',
  'An entry tooltip is shown for the focused entry, not only under the pointer.',
  {
    setup: ({ d, button }) => {
      d.items = [
        { id: 'merge', label: 'Merge', tooltip: 'Keeps both histories' },
        { id: 'squash', label: 'Squash', tooltip: 'One commit per branch' },
      ];
      button('Open with the keyboard', () => d.show('keyboard'));
    },
    code: "d.items = [{ id: 'merge', label: 'Merge', tooltip: 'Keeps both histories' }, { id: 'squash', label: 'Squash', tooltip: 'One commit per branch' }];\nbutton('Open with the keyboard', () => d.show('keyboard'));",
  },
);
