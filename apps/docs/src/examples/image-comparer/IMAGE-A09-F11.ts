import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale lengthens and accents built-in text.',
  {
    attributes: [['pseudo-locale', true]],
    setup: async ({ s, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(s.text('comparerBefore'));
      });
      button('Off', () => {
        s.pseudoLocale = false;
      });
    },
    code: "button('Read', async () => { await s.updateComplete; log(s.text('comparerBefore')); });\nbutton('Off', () => { s.pseudoLocale = false; });",
  },
);
