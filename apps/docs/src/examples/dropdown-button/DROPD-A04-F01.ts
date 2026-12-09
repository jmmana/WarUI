import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F01',
  'Keyboard activation and typeahead',
  'Arrow keys open the menu and typing jumps to the matching entry.',
  {
    setup: ({ d, button }) => {
      d.items = ['Apple', 'Banana', 'Cherry', 'Mango', 'Melon', 'Peach'].map(
        (label) => ({ id: label, label }),
      );
      button('Focus the button, then press ArrowDown and type "me"', () =>
        d.focus(),
      );
    },
    code: "d.items = ['Apple', 'Banana', 'Cherry', 'Mango', 'Melon', 'Peach'].map((label) => ({ id: label, label }));\nbutton('Focus the button, then press ArrowDown and type \"me\"', () => d.focus());",
  },
);
