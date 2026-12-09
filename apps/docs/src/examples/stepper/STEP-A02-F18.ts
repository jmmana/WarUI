import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F18',
  'Navigation Concurrency and Superseded Guards',
  'A newer navigation wins over one still waiting on its guard.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', {
        beforeLeave: ({ to }) =>
          new Promise<boolean>((done) =>
            setTimeout(() => done(true), to === 1 ? 600 : 50),
          ),
      });
      button('Two quick moves', async () => {
        const slow = s.goTo(1);
        const fast = s.goTo(3);
        log(`slow: ${await slow}, fast: ${await fast}`);
        log(s.getState().id);
      });
    },
    code: "s.updateStep('cart', { beforeLeave: ({ to }) => new Promise<boolean>((done) => setTimeout(() => done(true), to === 1 ? 600 : 50)) });\nbutton('Two quick moves', async () => { const slow = s.goTo(1); const fast = s.goTo(3); log(`slow: ${await slow}, fast: ${await fast}`); log(s.getState().id); });",
  },
);
