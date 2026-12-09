import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F02',
  'State-aware step indicator (icon) slot',
  'stateTemplates draws a different indicator per status.',
  {
    setup: ({ s, button, el }) => {
      s.stateTemplates = {
        active: () => el('b', '●'),
        completed: () => el('b', '✔'),
        pending: () => el('span', '○'),
      };
      button('Next', () => s.next());
    },
    code: "s.stateTemplates = { active: () => el('b', '●'), completed: () => el('b', '✔'), pending: () => el('span', '○') };\nbutton('Next', () => s.next());",
  },
);
