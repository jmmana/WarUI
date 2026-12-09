import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F17',
  'Finish Handling with beforeFinish Guard',
  'beforeFinish can stop completion; success fires war-complete.',
  {
    setup: ({ s, log, button }) => {
      let confirmed = false;
      s.beforeFinish = () => confirmed;
      button('Go to the end', async () => {
        await s.goTo('review');
      });
      button('Finish', async () => {
        log(`finished: ${await s.finish()}`);
      });
      button('Confirm', () => {
        confirmed = true;
        log('confirmed');
      });
    },
    code: "let confirmed = false;\ns.beforeFinish = () => confirmed;\nbutton('Go to the end', async () => { await s.goTo('review'); });\nbutton('Finish', async () => { log(`finished: ${await s.finish()}`); });\nbutton('Confirm', () => { confirmed = true; log('confirmed'); });",
  },
);
