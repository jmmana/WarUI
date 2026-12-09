import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F11',
  'Pseudo-locale and layout testing',
  'pseudoLocale lengthens built-in strings to test the layout.',
  {
    setup: ({ d, button }) => {
      d.items = [];
      d.pseudoLocale = true;
      button('Toggle pseudo-locale', () => {
        d.pseudoLocale = !d.pseudoLocale;
        void d.show();
      });
    },
    code: "d.items = [];\nd.pseudoLocale = true;\nbutton('Toggle pseudo-locale', () => { d.pseudoLocale = !d.pseudoLocale; void d.show(); });",
  },
);
