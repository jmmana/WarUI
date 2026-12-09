import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F16',
  'Non-Blocking Async Step Validation',
  'The page stays responsive while validating.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () => new Promise((done) => setTimeout(() => done(true), 800)),
      };
      let clicks = 0;
      button('Next', async () => {
        await s.next();
        log(`moved after ${clicks} other clicks`);
      });
      button('Other work', () => {
        log(`click ${++clicks}, pending ${s.getState().pending}`);
      });
    },
    code: "s.validators = { cart: () => new Promise((done) => setTimeout(() => done(true), 800)) };\nlet clicks = 0;\nbutton('Next', async () => { await s.next(); log(`moved after ${clicks} other clicks`); });\nbutton('Other work', () => { log(`click ${++clicks}, pending ${s.getState().pending}`); });",
  },
);
