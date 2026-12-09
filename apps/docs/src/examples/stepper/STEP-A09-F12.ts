import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F12',
  'Connector and Progress Fill Mirroring',
  'Connector fill runs from the right.',
  {
    setup: ({ s, log, button }) => {
      s.dir = 'rtl';

      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(
          getComputedStyle(
            s.shadowRoot!.querySelector('.connector')!,
          ).backgroundImage.slice(0, 60),
        );
      });
    },
    code: "s.dir = 'rtl';\n\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(getComputedStyle(s.shadowRoot!.querySelector('.connector')!).backgroundImage.slice(0, 60)); });",
  },
);
