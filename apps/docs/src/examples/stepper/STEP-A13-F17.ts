import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F17',
  'Custom Header Templates with a Shared Context',
  'One context object serves every template.',
  {
    setup: ({ s, button, el }) => {
      s.headerTemplate = (c) =>
        el(
          'span',
          `${c.index + 1}/${c.count} ${c.step.label} ${c.active ? '(here)' : ''}`,
        );
      button('Next', () => s.next());
    },
    code: "s.headerTemplate = (c) => el('span', `${c.index + 1}/${c.count} ${c.step.label} ${c.active ? '(here)' : ''}`);\nbutton('Next', () => s.next());",
  },
);
