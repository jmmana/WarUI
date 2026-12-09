import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F15',
  'Final submit with full validation',
  'validate-on="submit" checks every step on Finish and opens the first failure.',
  {
    attributes: [['validate-on', 'submit']],
    setup: ({ s, log, button }) => {
      let ok = false;
      s.validators = { address: () => ok || 'Address missing' };
      button('Finish from the end', async () => {
        await s.goTo('review');
        log(`finished: ${await s.finish()}, on ${s.getState().id}`);
      });
      button('Fix the address', () => {
        ok = true;
      });
    },
    code: "let ok = false;\ns.validators = { address: () => ok || 'Address missing' };\nbutton('Finish from the end', async () => { await s.goTo('review'); log(`finished: ${await s.finish()}, on ${s.getState().id}`); });\nbutton('Fix the address', () => { ok = true; });",
  },
);
