import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F12',
  'Item tooltips and previews',
  'The highlighted item shows its preview below the list.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'a', label: 'Arial', tooltip: 'A plain sans serif.' },
        { id: 'g', label: 'Georgia', tooltip: 'A serif for long reading.' },
      ];
    },
    code: "drop.items = [{ id: 'a', label: 'Arial', tooltip: 'A plain sans serif.' }, { id: 'g', label: 'Georgia', tooltip: 'A serif for long reading.' }];",
  },
);
