import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F01',
  'Linear Mode with Next and Back',
  'linear allows only the next step; later headers stay locked.',
  {
    attributes: [['linear', true]],
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      button('Jump to Review', async () => {
        log(`moved: ${await s.goTo('review', 'header')}`);
      });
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
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nbutton('Jump to Review', async () => { log(`moved: ${await s.goTo('review', 'header')}`); });\nbutton('Next', async () => { await s.next(); await s.updateComplete; at(); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; at(); });",
  },
);
