import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F13',
  'Live-region progress announcements',
  'Every change announces Step X of Y.',
  {
    setup: ({ s, log, button }) => {
      s.on('announce', (event) => log(event.detail.message));
      button('Next', () => s.next());
    },
    code: "s.on('announce', (event) => log(event.detail.message));\nbutton('Next', () => s.next());",
  },
);
