import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F19',
  'Opt-In Local Performance Instrumentation',
  'getDiagnostics() and getStats() stay in the page.',
  {
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Read', () => {
        log(s.getDiagnostics());
        log(s.getStats());
      });
    },
    code: "button('Next', () => s.next());\nbutton('Read', () => { log(s.getDiagnostics()); log(s.getStats()); });",
  },
);
