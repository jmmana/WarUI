import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F04',
  'aria-disabled for locked steps',
  'Disabled steps stay focusable and say they are disabled.',
  {
    setup: ({ s, log, button }) => {
      const head = (id: string) =>
        s.shadowRoot!.querySelector<HTMLElement>(`[data-header="${id}"]`)!;
      s.updateStep('pay', { disabled: true });
      button('Read', () =>
        log(
          `aria-disabled=${head('pay').getAttribute('aria-disabled')}, native disabled=${head('pay').hasAttribute('disabled')}`,
        ),
      );
    },
    code: "const head = (id: string) => s.shadowRoot!.querySelector<HTMLElement>(`[data-header=\"${id}\"]`)!;\ns.updateStep('pay', { disabled: true });\nbutton('Read', () => log(`aria-disabled=${head('pay').getAttribute('aria-disabled')}, native disabled=${head('pay').hasAttribute('disabled')}`));",
  },
);
