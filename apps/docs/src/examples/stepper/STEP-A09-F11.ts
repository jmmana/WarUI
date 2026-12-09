import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F11',
  'Full RTL Layout Mirroring (Horizontal)',
  'The first step is on the right.',
  {
    setup: ({ s, log, button }) => {
      s.dir = 'rtl';

      button('Positions', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => Math.round(n.getBoundingClientRect().x))
            .join(' > '),
        ),
      );
    },
    code: "s.dir = 'rtl';\n\nbutton('Positions', () => log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => Math.round(n.getBoundingClientRect().x)).join(' > ')));",
  },
);
