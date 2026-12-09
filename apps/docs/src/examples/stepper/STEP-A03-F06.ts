import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F06',
  'Asynchronous validation with pending state',
  'An async validator shows loading until it answers.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () =>
          new Promise((done) => setTimeout(() => done('Out of stock'), 600)),
      };
      button('Next', async () => {
        const moving = s.next();
        await new Promise((done) => setTimeout(done, 100));
        log(`status ${s.statusOf(0)}`);
        await moving;
        log(`status ${s.statusOf(0)}`);
      });
    },
    code: "s.validators = { cart: () => new Promise((done) => setTimeout(() => done('Out of stock'), 600)) };\nbutton('Next', async () => { const moving = s.next(); await new Promise((done) => setTimeout(done, 100)); log(`status ${s.statusOf(0)}`); await moving; log(`status ${s.statusOf(0)}`); });",
  },
);
