import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F12',
  'Step State Flags in the Model',
  'completed, disabled, error, warning and loading can be set per step.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Set flags', async () => {
        s.updateStep('cart', { completed: true });
        s.updateStep('address', { error: 'Missing zip' });
        s.updateStep('pay', { warning: 'Card expires soon' });
        s.updateStep('review', { disabled: true });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
      button('Loading', async () => {
        s.updateStep('pay', { loading: true });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Set flags', async () => { s.updateStep('cart', { completed: true }); s.updateStep('address', { error: 'Missing zip' }); s.updateStep('pay', { warning: 'Card expires soon' }); s.updateStep('review', { disabled: true }); await new Promise((done) => setTimeout(done, 60)); at(); });\nbutton('Loading', async () => { s.updateStep('pay', { loading: true }); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
