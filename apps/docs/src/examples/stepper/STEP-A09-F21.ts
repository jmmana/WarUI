import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F21',
  'Pseudo-Localization QA Mode',
  'Stretched accented text exposes truncation.',
  {
    setup: ({ s, log, button }) => {
      button('Pseudo', async () => {
        s.pseudoLocale = true;
        await s.updateComplete;
        log(s.asText()[0]);
      });
      button('Normal', () => {
        s.pseudoLocale = false;
      });
    },
    code: "button('Pseudo', async () => { s.pseudoLocale = true; await s.updateComplete; log(s.asText()[0]); });\nbutton('Normal', () => { s.pseudoLocale = false; });",
  },
);
