import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F06',
  'Pluralized Counters and Status Messages',
  'Counts use plural rules.',
  {
    setup: ({ s, log, button }) => {
      for (const count of [1, 4])
        button(`${count}`, () => log(s.text('kitItems', { count })));
      button('Summary', () => log(s.getSummary()));
    },
    code: "for (const count of [1, 4]) button(`${count}`, () => log(s.text('kitItems', { count })));\nbutton('Summary', () => log(s.getSummary()));",
  },
);
