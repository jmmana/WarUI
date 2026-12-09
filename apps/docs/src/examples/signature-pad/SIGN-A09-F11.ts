import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale lengthens and accents built-in text.',
  {
    attributes: [['pseudo-locale', true]],
    setup: async ({ s, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(s.text('signatureSignHere'));
      });
      button('Off', () => {
        s.pseudoLocale = false;
      });
    },
    code: "button('Read', async () => { await s.updateComplete; log(s.text('signatureSignHere')); });\nbutton('Off', () => { s.pseudoLocale = false; });",
  },
);
