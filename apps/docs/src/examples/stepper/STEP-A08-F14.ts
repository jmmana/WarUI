import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F14',
  'Step error state and validation announcements',
  'Validation errors are announced with the step name.',
  {
    setup: ({ s, log, button }) => {
      s.validators = { cart: () => 'Cart is empty' };
      s.on('announce', (event) => log(event.detail.message));
      button('Next', () => s.next());
    },
    code: "s.validators = { cart: () => 'Cart is empty' };\ns.on('announce', (event) => log(event.detail.message));\nbutton('Next', () => s.next());",
  },
);
