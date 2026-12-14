import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F12',
  'Unstyled composable primitives',
  'unstyled removes the built-in look and keeps every role, attribute and key.',
  {
    attributes: [['unstyled', true]],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('List the roles', () => {
        const roles = [...s.shadowRoot!.querySelectorAll('[role]')].map(
          (node) => node.getAttribute('role'),
        );
        log([...new Set(roles)].join(', '));
      });
    },
    code: "stepper.unstyled = true; // plain semantic markup, fully operable by keyboard\nbutton('List the roles', () => log([...new Set([...s.shadowRoot.querySelectorAll('[role]')].map((node) => node.getAttribute('role')))].join(', ')));",
  },
);
