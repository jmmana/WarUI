import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F05',
  'Skipped State',
  'Skipped steps have a dashed marker.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Skip Address', async () => {
        await s.goTo('address');
        await s.skip();
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Skip Address', async () => { await s.goTo('address'); await s.skip(); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
