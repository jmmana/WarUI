import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F19',
  'Nested and Multiple Themes on One Page',
  'Two steppers can use different themes side by side.',
  {
    setup: ({ s, log, button, make }) => {
      const other = make({ theme: 'dark' });
      s.theme = 'light';
      button('Read', async () => {
        await other.updateComplete;
        log(`${s.resolvedTheme} and ${other.resolvedTheme}`);
      });
    },
    code: "const other = make({ theme: 'dark' });\ns.theme = 'light';\nbutton('Read', async () => { await other.updateComplete; log(`${s.resolvedTheme} and ${other.resolvedTheme}`); });",
  },
);
