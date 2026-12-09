import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F02',
  'Translatable strings',
  'Every built-in text can be replaced; Spanish ships built in.',
  {
    setup: async ({ s, log, button }) => {
      button('Spanish', () => {
        s.locale = 'es';
      });
      button('Own wording', () => {
        s.messages = { signatureSignHere: 'My own words' };
      });
      button('Read a message', async () => {
        await s.updateComplete;
        log(s.text('signatureSignHere'));
      });
    },
    code: "button('Spanish', () => { s.locale = 'es'; });\nbutton('Own wording', () => { s.messages = { signatureSignHere: 'My own words' }; });\nbutton('Read a message', async () => { await s.updateComplete; log(s.text('signatureSignHere')); });",
  },
);
