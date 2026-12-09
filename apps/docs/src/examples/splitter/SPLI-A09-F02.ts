import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F02',
  'Translatable strings',
  'Labels come in English and Spanish and messages overrides them.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('[role=separator]')!
            .getAttribute('aria-label'),
        );
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        read();
      });
      button('Override', async () => {
        s.messages = { splitterDivider: '{before} <> {after}' };
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('[role=separator]')!.getAttribute('aria-label'));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); read(); });\nbutton('Override', async () => { s.messages = { splitterDivider: '{before} <> {after}' }; await s.updateComplete; read(); });",
  },
);
