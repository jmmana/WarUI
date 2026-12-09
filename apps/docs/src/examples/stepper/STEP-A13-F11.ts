import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F11',
  'validate Event and Per-Step Validators',
  'Validators run per step and report through war-validate.',
  {
    setup: ({ s, log, button }) => {
      s.validators = { cart: () => 'Empty cart' };
      s.on('validate', (event) => log(event.detail));
      button('Next', () => s.next());
    },
    code: "s.validators = { cart: () => 'Empty cart' };\ns.on('validate', (event) => log(event.detail));\nbutton('Next', () => s.next());",
  },
);
