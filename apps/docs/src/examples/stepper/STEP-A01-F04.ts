import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F04',
  'Labels and Sublabels',
  'label names a step and sublabel adds a second line.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', { sublabel: '3 items' });
      s.updateStep('pay', { sublabel: 'Card or transfer' });
      button('Read headers', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => n.textContent!.replace(/\s+/g, ' ').trim())
            .join(' | '),
        ),
      );
    },
    code: "s.updateStep('cart', { sublabel: '3 items' });\ns.updateStep('pay', { sublabel: 'Card or transfer' });\nbutton('Read headers', () => log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.textContent!.replace(/\\s+/g, ' ').trim()).join(' | ')));",
  },
);
