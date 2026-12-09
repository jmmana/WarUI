import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F16',
  'Hide and Show Steps',
  'hidden removes a step from the flow until shown again.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Hide Address', async () => {
        s.updateStep('address', { hidden: true });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
      button('Show it', async () => {
        s.updateStep('address', { hidden: false });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Hide Address', async () => { s.updateStep('address', { hidden: true }); await new Promise((done) => setTimeout(done, 60)); at(); });\nbutton('Show it', async () => { s.updateStep('address', { hidden: false }); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
