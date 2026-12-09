import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F12',
  'complete Event',
  'war-complete carries values, completed and skipped steps.',
  {
    setup: ({ s, log, button }) => {
      s.on('complete', (event) => log(event.detail));
      button('Finish', async () => {
        await s.goTo('review');
        await s.finish();
      });
    },
    code: "s.on('complete', (event) => log(event.detail));\nbutton('Finish', async () => { await s.goTo('review'); await s.finish(); });",
  },
);
