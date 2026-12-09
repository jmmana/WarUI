import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F17',
  'Interrupted Transition Handling',
  'A quick second move cancels the first transition and ends only once.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      s.on('transition-end', (event) => log(`ended: ${event.detail.step}`));
      button('Two moves at once', async () => {
        await s.next();
        await s.next();
        log(s.getState().id);
      });
    },
    code: "s.on('transition-end', (event) => log(`ended: ${event.detail.step}`));\nbutton('Two moves at once', async () => { await s.next(); await s.next(); log(s.getState().id); });",
  },
);
