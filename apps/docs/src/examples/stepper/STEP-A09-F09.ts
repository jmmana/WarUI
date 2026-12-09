import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F09',
  'Missing Translation Diagnostics',
  'pseudo-locale marks every built-in text, so hard-coded strings stand out.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('.actions')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      button('Pseudo', async () => {
        s.pseudoLocale = true;
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('.actions')!.textContent!.replace(/\\s+/g, ' ').trim());\nbutton('Pseudo', async () => { s.pseudoLocale = true; await s.updateComplete; read(); });",
  },
);
