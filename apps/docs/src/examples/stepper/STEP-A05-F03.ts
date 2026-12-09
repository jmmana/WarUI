import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F03',
  'Disabled Steps',
  'Disabled steps cannot be opened and are passed over by Next.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Disable Address, then Next', async () => {
        s.updateStep('address', { disabled: true });
        await s.updateComplete;
        await s.next();
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Disable Address, then Next', async () => { s.updateStep('address', { disabled: true }); await s.updateComplete; await s.next(); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
