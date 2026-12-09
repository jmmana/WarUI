import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F01',
  'Locale Option and Default String Bundle',
  'locale picks the built-in English or Spanish texts.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('.actions')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 200));
          read();
        });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('.actions')!.textContent!.replace(/\\s+/g, ' ').trim());\nfor (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 200)); read(); });",
  },
);
