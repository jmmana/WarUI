import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F09',
  'Asynchronous beforeLeave Guard with Pending State',
  'While an async guard runs the step shows loading and Next is disabled.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', {
        beforeLeave: () =>
          new Promise<boolean>((done) => setTimeout(() => done(true), 600)),
      });
      button('Next', async () => {
        const moving = s.next();
        await new Promise((done) => setTimeout(done, 100));
        log(`pending: ${s.getState().pending}, status ${s.statusOf(0)}`);
        await moving;
        log(s.getState().id);
      });
    },
    code: "s.updateStep('cart', { beforeLeave: () => new Promise<boolean>((done) => setTimeout(() => done(true), 600)) });\nbutton('Next', async () => { const moving = s.next(); await new Promise((done) => setTimeout(done, 100)); log(`pending: ${s.getState().pending}, status ${s.statusOf(0)}`); await moving; log(s.getState().id); });",
  },
);
