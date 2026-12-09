import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F08',
  'State Attributes for Styling',
  'data-war-step and data-war-state reflect the state.',
  {
    setup: ({ s, log, button }) => {
      button('Read', () =>
        log(
          `data-war-step=${s.getAttribute('data-war-step')} data-war-state=${s.getAttribute('data-war-state')}`,
        ),
      );
      button('Next', () => s.next());
    },
    code: "button('Read', () => log(`data-war-step=${s.getAttribute('data-war-step')} data-war-state=${s.getAttribute('data-war-state')}`));\nbutton('Next', () => s.next());",
  },
);
