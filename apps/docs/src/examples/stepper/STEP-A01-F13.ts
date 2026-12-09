import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F13',
  'Add Steps at Runtime',
  'addStep inserts a step and keeps the current one selected.',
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
      button('Add a Gift step first', async () => {
        s.addStep({ id: `gift${s.steps.length}`, label: 'Gift' }, 0);
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Go to Payment', async () => { await s.goTo('pay'); at(); });\nbutton('Add a Gift step first', async () => { s.addStep({ id: `gift${s.steps.length}`, label: 'Gift' }, 0); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
