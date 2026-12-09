import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F12',
  'Visible focus indicators',
  'Focused headers have a clear outline.',
  {
    setup: ({ s, log, button }) => {
      button('Focus a header', () => {
        const head = s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!;
        head.focus({ focusVisible: true } as FocusOptions);
        const style = getComputedStyle(head);
        log(`${style.outlineStyle} ${style.outlineWidth}`);
      });
    },
    code: "button('Focus a header', () => { const head = s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!; head.focus({ focusVisible: true } as FocusOptions); const style = getComputedStyle(head); log(`${style.outlineStyle} ${style.outlineWidth}`); });",
  },
);
