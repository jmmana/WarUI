import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F01',
  'Core Status States: Pending, Active, Completed',
  'Steps move from pending to active to completed.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Read', at);
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Read', at);\nbutton('Next', async () => { await s.next(); await s.updateComplete; at(); });",
  },
);
