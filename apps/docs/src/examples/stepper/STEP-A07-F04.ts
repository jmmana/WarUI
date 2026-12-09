import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F04',
  'Step content panel slots',
  'Children with data-label are projected into their panels.',
  {
    setup: ({ s, button, el }) => {
      s.steps = [];
      s.append(
        el('div', 'Slotted: terms of service', { 'data-label': 'Terms' }),
        el('div', 'Slotted: signature', { 'data-label': 'Sign' }),
      );
      button('Next', () => s.next());
    },
    code: "s.steps = [];\ns.append(el('div', 'Slotted: terms of service', { 'data-label': 'Terms' }), el('div', 'Slotted: signature', { 'data-label': 'Sign' }));\nbutton('Next', () => s.next());",
  },
);
