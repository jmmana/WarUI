import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F02',
  'Translatable strings',
  'Every built-in text can be replaced; Spanish ships built in.',
  {
    setup: async ({ s, log, button }) => {
      button('Spanish', () => {
        s.locale = 'es';
      });
      button('Own wording', () => {
        s.messages = { comparerBefore: 'My own words' };
      });
      button('Read a message', async () => {
        await s.updateComplete;
        log(s.text('comparerBefore'));
      });
    },
    code: "button('Spanish', () => { s.locale = 'es'; });\nbutton('Own wording', () => { s.messages = { comparerBefore: 'My own words' }; });\nbutton('Read a message', async () => { await s.updateComplete; log(s.text('comparerBefore')); });",
  },
);
