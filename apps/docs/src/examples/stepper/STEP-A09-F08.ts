import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F08',
  'Async Locale Bundles and Fallback Chain',
  'A regional tag falls back to its language and then to English.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('.actions')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      for (const locale of ['es-CO', 'fr-FR'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 300));
          read();
        });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('.actions')!.textContent!.replace(/\\s+/g, ' ').trim());\nfor (const locale of ['es-CO', 'fr-FR']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 300)); read(); });",
  },
);
