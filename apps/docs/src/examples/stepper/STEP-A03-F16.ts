import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F16',
  'Server error mapping',
  'setErrors() places server messages on their steps and opens the first.',
  {
    setup: ({ s, log, button }) => {
      button('Server answers', async () => {
        s.setErrors({
          pay: ['Card declined'],
          review: [{ field: 'terms', message: 'Terms changed' }],
        });
        await new Promise((done) => setTimeout(done, 40));
        log(s.getState().id);
        log(s.getErrors());
      });
      button('Clear', () => s.clearErrors());
    },
    code: "button('Server answers', async () => { s.setErrors({ pay: ['Card declined'], review: [{ field: 'terms', message: 'Terms changed' }] }); await new Promise((done) => setTimeout(done, 40)); log(s.getState().id); log(s.getErrors()); });\nbutton('Clear', () => s.clearErrors());",
  },
);
