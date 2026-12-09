import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F05',
  'Optional Steps and skip()',
  'skip() leaves an optional step without completing it.',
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
      button('skip()', async () => {
        await s.skip();
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Next', async () => { await s.next(); at(); });\nbutton('skip()', async () => { await s.skip(); at(); });",
  },
);
