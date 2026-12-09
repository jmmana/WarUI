import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F07',
  'Optional and Required Flags',
  'Optional steps say so and offer Skip; the others are required.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Go to Address', async () => {
        await s.next();
        at();
      });
      button('Skip it', async () => {
        log(`skipped: ${await s.skip()}`);
        at();
      });
      button('Skip a required step', async () => {
        log(`skipped: ${await s.skip()}`);
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Go to Address', async () => { await s.next(); at(); });\nbutton('Skip it', async () => { log(`skipped: ${await s.skip()}`); at(); });\nbutton('Skip a required step', async () => { log(`skipped: ${await s.skip()}`); });",
  },
);
