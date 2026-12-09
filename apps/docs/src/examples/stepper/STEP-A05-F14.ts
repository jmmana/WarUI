import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F14',
  'Status Text Labels and Localization',
  'Each status has a text for screen readers in the language in use.',
  {
    setup: ({ s, log, button }) => {
      button('Text', () => log(s.asText()));
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        log(s.asText());
      });
    },
    code: "button('Text', () => log(s.asText()));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); log(s.asText()); });",
  },
);
