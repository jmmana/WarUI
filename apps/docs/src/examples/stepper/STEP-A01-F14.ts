import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F14',
  'Remove Steps at Runtime',
  'removeStep drops a step and its state.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Go to Payment', async () => {
        await s.goTo('pay');
        at();
      });
      button('Remove Address', async () => {
        s.removeStep('address');
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Go to Payment', async () => { await s.goTo('pay'); at(); });\nbutton('Remove Address', async () => { s.removeStep('address'); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
