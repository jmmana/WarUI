import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F15',
  'History-Based Back Navigation',
  'back() returns to the step you came from, not just the previous one.',
  {
    setup: ({ s, log, button }) => {
      button('Jump to Review', async () => {
        await s.goTo('review');
        log(s.getState().id);
      });
      button('back()', async () => {
        await s.back();
        log(s.getState().id);
      });
    },
    code: "button('Jump to Review', async () => { await s.goTo('review'); log(s.getState().id); });\nbutton('back()', async () => { await s.back(); log(s.getState().id); });",
  },
);
