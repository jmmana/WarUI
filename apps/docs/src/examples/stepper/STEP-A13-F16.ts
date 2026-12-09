import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F16',
  'Declarative Step Content per Framework',
  'Content is ordinary children in every framework.',
  {
    setup: ({ s, button, el }) => {
      s.steps = [];
      s.append(
        el('div', 'Declared as a child element', { 'data-label': 'First' }),
        el('div', 'Another child', { 'data-label': 'Second' }),
      );
      button('Next', () => s.next());
    },
    code: "s.steps = [];\ns.append(el('div', 'Declared as a child element', { 'data-label': 'First' }), el('div', 'Another child', { 'data-label': 'Second' }));\nbutton('Next', () => s.next());",
  },
);
