import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F05',
  'Tablist pattern mode',
  'pattern="tabs" uses tablist, tab and tabpanel.',
  {
    attributes: [['pattern', 'tabs']],
    setup: ({ s, log, button }) => {
      button('Roles', () =>
        log(
          ['ol', '[data-header]', '[data-panel]']
            .map((q) => s.shadowRoot!.querySelector(q)!.getAttribute('role'))
            .join(', '),
        ),
      );
    },
    code: "button('Roles', () => log(['ol', '[data-header]', '[data-panel]'].map((q) => s.shadowRoot!.querySelector(q)!.getAttribute('role')).join(', ')));",
  },
);
