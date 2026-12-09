import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F06',
  'Skipped-Step Tracking and Revisiting',
  'Skipped steps are listed and lose the mark when revisited.',
  {
    setup: ({ s, log, button }) => {
      button('Skip Address', async () => {
        await s.goTo('address');
        await s.skip();
        log(`skipped: ${s.getState().skipped.join()}`);
      });
      button('Revisit', async () => {
        await s.goTo('address');
        log(`skipped: ${s.getState().skipped.join() || 'none'}`);
      });
    },
    code: "button('Skip Address', async () => { await s.goTo('address'); await s.skip(); log(`skipped: ${s.getState().skipped.join()}`); });\nbutton('Revisit', async () => { await s.goTo('address'); log(`skipped: ${s.getState().skipped.join() || 'none'}`); });",
  },
);
