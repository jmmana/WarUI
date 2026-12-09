import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F07',
  'The stepChange Event and Its Payload',
  'war-step-change carries from, to, ids and cause.',
  {
    setup: ({ s, log, button }) => {
      s.on('step-change', (event) => log(event.detail));
      button('Next', () => s.next());
    },
    code: "s.on('step-change', (event) => log(event.detail));\nbutton('Next', () => s.next());",
  },
);
