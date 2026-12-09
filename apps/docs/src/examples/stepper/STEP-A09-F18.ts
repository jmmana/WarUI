import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F18',
  'Responsive Compact Mode with Localized Counter',
  'Narrow steppers show a translated Step X of Y.',
  {
    attributes: [['mobile-below', '480']],
    setup: ({ s, log, button }) => {
      button('Narrow in Spanish', async () => {
        s.locale = 'es';
        s.style.inlineSize = '320px';
        await new Promise((done) => setTimeout(done, 300));
        log(s.shadowRoot!.querySelector('.mobile')?.textContent?.trim());
      });
    },
    code: "button('Narrow in Spanish', async () => { s.locale = 'es'; s.style.inlineSize = '320px'; await new Promise((done) => setTimeout(done, 300)); log(s.shadowRoot!.querySelector('.mobile')?.textContent?.trim()); });",
  },
);
