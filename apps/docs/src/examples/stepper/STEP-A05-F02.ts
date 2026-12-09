import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F02',
  'Error and Warning States',
  'Error and warning have their own marker shape and text.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Set both', async () => {
        s.updateStep('address', { error: 'Zip missing' });
        s.updateStep('pay', { warning: 'Expires soon' });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Set both', async () => { s.updateStep('address', { error: 'Zip missing' }); s.updateStep('pay', { warning: 'Expires soon' }); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
