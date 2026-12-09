import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F01',
  'Framework-Agnostic Core with the <war-stepper> Web Component',
  'Plain DOM calls and events.',
  {
    setup: ({ s, log, button }) => {
      button('next()', async () => {
        await s.next();
        log(s.getState().id);
      });
    },
    code: "button('next()', async () => { await s.next(); log(s.getState().id); });",
  },
);
