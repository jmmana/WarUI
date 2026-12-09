import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F03',
  'Error, warning and success header states',
  'Headers show the outcome of validation.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Set states', async () => {
        s.updateStep('cart', { completed: true });
        s.updateStep('address', { error: true });
        s.updateStep('pay', { warning: 'Check' });
        await s.goTo('review');
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Set states', async () => { s.updateStep('cart', { completed: true }); s.updateStep('address', { error: true }); s.updateStep('pay', { warning: 'Check' }); await s.goTo('review'); await s.updateComplete; at(); });",
  },
);
