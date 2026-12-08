import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F10',
  'Icon-only dropdown',
  'iconOnly hides the text and keeps it as the accessible name.',
  {
    setup: ({ d }) => {
      d.primaryIcon = '⋯';
      d.iconOnly = true;
    },
    code: "d.primaryIcon = '⋯';\nd.iconOnly = true;",
  },
);
