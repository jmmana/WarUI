import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F12',
  'Guard Execution Policy for Jumps and Direction',
  'guard-policy="each" validates every step a jump passes over; going back runs no validation.',
  {
    setup: ({ s, log, button }) => {
      s.validators = { address: () => 'Address is missing' };
      for (const policy of ['current', 'each'] as const)
        button(policy, async () => {
          s.reset();
          s.guardPolicy = policy;
          await s.updateComplete;
          await s.goTo('review');
          await new Promise((done) => setTimeout(done, 40));
          log(`${policy}: landed on ${s.getState().id}`);
        });
    },
    code: "s.validators = { address: () => 'Address is missing' };\nfor (const policy of ['current', 'each'] as const) button(policy, async () => { s.reset(); s.guardPolicy = policy; await s.updateComplete; await s.goTo('review'); await new Promise((done) => setTimeout(done, 40)); log(`${policy}: landed on ${s.getState().id}`); });",
  },
);
