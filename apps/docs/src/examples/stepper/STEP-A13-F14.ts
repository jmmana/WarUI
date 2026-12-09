import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F14',
  'Async Guards and Validators with Pending State',
  'getState().pending is true while waiting.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () => new Promise((done) => setTimeout(() => done(true), 500)),
      };
      button('Next', async () => {
        const moving = s.next();
        await new Promise((done) => setTimeout(done, 80));
        log(`pending ${s.getState().pending}`);
        await moving;
        log(`pending ${s.getState().pending}`);
      });
    },
    code: "s.validators = { cart: () => new Promise((done) => setTimeout(() => done(true), 500)) };\nbutton('Next', async () => { const moving = s.next(); await new Promise((done) => setTimeout(done, 80)); log(`pending ${s.getState().pending}`); await moving; log(`pending ${s.getState().pending}`); });",
  },
);
