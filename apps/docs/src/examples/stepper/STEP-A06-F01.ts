import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F01',
  'Built-in Content Panel per Step',
  'Each step has a panel that shows while it is active.',
  {
    setup: ({ s, log, button }) => {
      const panel = () =>
        s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(panel().textContent!.trim());
      });
    },
    code: "const panel = () => s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(panel().textContent!.trim()); });",
  },
);
