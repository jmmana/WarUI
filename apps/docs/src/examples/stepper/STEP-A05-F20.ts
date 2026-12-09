import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F20',
  'Aggregate Status Summary',
  'summary shows how many steps are complete or have errors.',
  {
    attributes: [['summary', true]],
    setup: ({ s, log, button }) => {
      button('Next', async () => {
        await s.next();
        log(s.getSummary());
      });
      button('Error', async () => {
        s.updateStep('pay', { error: true });
        await new Promise((done) => setTimeout(done, 60));
        log(s.getSummary());
      });
    },
    code: "button('Next', async () => { await s.next(); log(s.getSummary()); });\nbutton('Error', async () => { s.updateStep('pay', { error: true }); await new Promise((done) => setTimeout(done, 60)); log(s.getSummary()); });",
  },
);
