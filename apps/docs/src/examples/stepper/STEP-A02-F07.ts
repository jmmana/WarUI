import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F07',
  'Reset API',
  'reset() returns to the first step and clears the state.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Advance twice', async () => {
        await s.next();
        await s.next();
        at();
      });
      button('reset()', async () => {
        s.reset();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Advance twice', async () => { await s.next(); await s.next(); at(); });\nbutton('reset()', async () => { s.reset(); await s.updateComplete; at(); });",
  },
);
