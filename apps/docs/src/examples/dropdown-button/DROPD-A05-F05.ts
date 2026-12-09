import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F05',
  'Data as text alternative',
  'describe() returns the whole menu as plain text.',
  {
    setup: ({ d, log, button }) => {
      button('describe()', () => log(d.describe()));
    },
    code: "button('describe()', () => log(d.describe()));",
  },
);
