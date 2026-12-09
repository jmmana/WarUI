import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F17',
  'Non-colour state cues and prefers-contrast',
  'States differ by glyph, shape and underline, not only colour.',
  {
    setup: ({ s, log, button }) => {
      button('Set states', async () => {
        s.setCompleted('cart', true);
        s.updateStep('address', { error: true });
        await s.goTo('pay');
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map(
              (m) =>
                `${m.textContent!.trim()} ${getComputedStyle(m).borderTopLeftRadius}`,
            )
            .join(' | '),
        );
      });
    },
    code: "button('Set states', async () => { s.setCompleted('cart', true); s.updateStep('address', { error: true }); await s.goTo('pay'); await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => `${m.textContent!.trim()} ${getComputedStyle(m).borderTopLeftRadius}`).join(' | ')); });",
  },
);
