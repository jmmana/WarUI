import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F07',
  'Runtime Locale Switching with State Preservation',
  'Switching language keeps the step and the data.',
  {
    setup: ({ s, log, button }) => {
      button('Advance', async () => {
        await s.next();
        log(s.getState().id);
      });
      for (const locale of ['es', 'en'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 200));
          log(`${s.getState().id}: ${s.asText()[1]}`);
        });
    },
    code: "button('Advance', async () => { await s.next(); log(s.getState().id); });\nfor (const locale of ['es', 'en']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 200)); log(`${s.getState().id}: ${s.asText()[1]}`); });",
  },
);
