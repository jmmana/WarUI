import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F15',
  'Reorder Steps at Runtime',
  'moveStep changes the order and follows the current step.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Move Review first', async () => {
        s.moveStep('review', 0);
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
      button('Move it last', async () => {
        s.moveStep('review', 9);
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Move Review first', async () => { s.moveStep('review', 0); await new Promise((done) => setTimeout(done, 60)); at(); });\nbutton('Move it last', async () => { s.moveStep('review', 9); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
