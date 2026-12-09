import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F16',
  'Per-Step Completion and Error State',
  'Completion and errors are tracked per step.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Next', async () => {
        await s.next();
        at();
      });
      button('Error on Payment', async () => {
        s.updateStep('pay', { error: 'Card declined' });
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
      button('Completed', () =>
        log(s.getState().completed.join(', ') || 'none'),
      );
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Next', async () => { await s.next(); at(); });\nbutton('Error on Payment', async () => { s.updateStep('pay', { error: 'Card declined' }); await new Promise((done) => setTimeout(done, 60)); at(); });\nbutton('Completed', () => log(s.getState().completed.join(', ') || 'none'));",
  },
);
