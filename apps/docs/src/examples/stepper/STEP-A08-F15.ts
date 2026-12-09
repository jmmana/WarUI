import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F15',
  'Screen-reader-friendly error summary',
  'Errors appear in an alert with links to the fields.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () => ({ errors: ['Add an item', 'Choose a size'] }),
      };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        const box = s.shadowRoot!.querySelector('.errors')!;
        log(
          `role=${box.getAttribute('role')}, ${box.querySelectorAll('a').length} links`,
        );
      });
    },
    code: "s.validators = { cart: () => ({ errors: ['Add an item', 'Choose a size'] }) };\nbutton('Next', async () => { await s.next(); await s.updateComplete; const box = s.shadowRoot!.querySelector('.errors')!; log(`role=${box.getAttribute('role')}, ${box.querySelectorAll('a').length} links`); });",
  },
);
