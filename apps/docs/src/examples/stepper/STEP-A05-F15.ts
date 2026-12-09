import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F15',
  'Custom Status Registry',
  'statuses defines your own states with icon, label and colour.',
  {
    setup: ({ s, log, button }) => {
      s.statuses = {
        review: { icon: '👀', label: 'In review', color: 'darkorange' },
      };
      button('Send Payment to review', async () => {
        s.updateStep('pay', { status: 'review' });
        await new Promise((done) => setTimeout(done, 60));
        log(s.asText()[2]);
      });
    },
    code: "s.statuses = { review: { icon: '👀', label: 'In review', color: 'darkorange' } };\nbutton('Send Payment to review', async () => { s.updateStep('pay', { status: 'review' }); await new Promise((done) => setTimeout(done, 60)); log(s.asText()[2]); });",
  },
);
