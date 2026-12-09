import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F19',
  'Detached controller and external action bars',
  'Buttons outside the stepper drive it through its methods.',
  {
    setup: ({ s, log, button }) => {
      s.actions = false;
      button('External Back', async () => {
        await s.back();
        log(s.getState().id);
      });
      button('External Next', async () => {
        await s.next();
        log(s.getState().id);
      });
    },
    code: "s.actions = false;\nbutton('External Back', async () => { await s.back(); log(s.getState().id); });\nbutton('External Next', async () => { await s.next(); log(s.getState().id); });",
  },
);
