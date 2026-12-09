import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F03',
  'Stable Test IDs',
  'data-testid and data-header give stable selectors.',
  {
    setup: ({ s, stage, log, button }) => {
      s.testid = 'checkout';
      button('Select', async () => {
        await s.updateComplete;
        const root = stage.querySelector('[data-testid=checkout]')!.shadowRoot!;
        log(
          [...root.querySelectorAll<HTMLElement>('[data-header]')]
            .map((n) => n.dataset.header)
            .join(),
        );
      });
    },
    code: "s.testid = 'checkout';\nbutton('Select', async () => { await s.updateComplete; const root = stage.querySelector('[data-testid=checkout]')!.shadowRoot!; log([...root.querySelectorAll<HTMLElement>('[data-header]')].map((n) => n.dataset.header).join()); });",
  },
);
