import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F18',
  'Composition with tabs',
  'pattern="tabs" gives the headers tab semantics for a tabbed wizard.',
  {
    attributes: [['pattern', 'tabs']],
    setup: ({ s, log, button }) => {
      button('Roles', () =>
        log(
          `${s.shadowRoot!.querySelector('ol')!.getAttribute('role')}: ${[...s.shadowRoot!.querySelectorAll('[role=tab]')].map((t) => t.getAttribute('aria-selected')).join(' ')}`,
        ),
      );
      button('Next', () => s.next());
    },
    code: "button('Roles', () => log(`${s.shadowRoot!.querySelector('ol')!.getAttribute('role')}: ${[...s.shadowRoot!.querySelectorAll('[role=tab]')].map((t) => t.getAttribute('aria-selected')).join(' ')}`));\nbutton('Next', () => s.next());",
  },
);
