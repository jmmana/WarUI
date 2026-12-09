import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F02',
  'Translatable Built-in Strings',
  'messages overrides any built-in string.',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('.actions')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      button('Override', async () => {
        s.messages = { stepperNext: 'Weiter', stepperBack: 'Zurück' };
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('.actions')!.textContent!.replace(/\\s+/g, ' ').trim());\nbutton('Override', async () => { s.messages = { stepperNext: 'Weiter', stepperBack: 'Zurück' }; await s.updateComplete; read(); });",
  },
);
