import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale lengthens built-in texts to test the layout.',
  {
    setup: ({ d, button }) => {
      d.backToTop = true;
      d.pseudoLocale = true;
      button('Toggle pseudo-locale', () => {
        d.pseudoLocale = !d.pseudoLocale;
      });
    },
    code: "d.backToTop = true;\nd.pseudoLocale = true;\nbutton('Toggle pseudo-locale', () => { d.pseudoLocale = !d.pseudoLocale; });",
  },
);
