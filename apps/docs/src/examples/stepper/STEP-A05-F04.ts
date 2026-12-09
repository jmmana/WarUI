import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F04',
  'Loading State Indicator',
  'A loading step shows a spinner.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Load Payment', async () => {
        s.updateStep('pay', { loading: true });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Load Payment', async () => { s.updateStep('pay', { loading: true }); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
