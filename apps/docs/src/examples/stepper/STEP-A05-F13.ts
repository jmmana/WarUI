import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F13',
  'Optional-Step Captions',
  'Optional steps carry a translated caption.',
  {
    setup: ({ s, log, button }) => {
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        log(
          s
            .shadowRoot!.querySelector('[data-header="address"]')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      });
    },
    code: "button('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); log(s.shadowRoot!.querySelector('[data-header=\"address\"]')!.textContent!.replace(/\\s+/g, ' ').trim()); });",
  },
);
