import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F10',
  'Uncontrolled Active Step',
  'Without binding, the stepper keeps its own position.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        at();
      });
      button('Back', async () => {
        await s.back();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Next', async () => { await s.next(); await s.updateComplete; at(); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; at(); });",
  },
);
