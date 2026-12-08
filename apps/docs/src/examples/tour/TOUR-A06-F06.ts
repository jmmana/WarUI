import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F06',
  'Step layout templates',
  'stepTemplate renders every step in a house style.',
  {
    setup: ({ s, button, show }) => {
      s.stepTemplate = (step, index) =>
        `Step template ${index + 1}: ${step.title}. ${step.text ?? ''}`;
      show();
      button('Default body', () => (s.stepTemplate = null));
    },
    code: "s.stepTemplate = (step, index) => `Step template ${index + 1}: ${step.title}. ${step.text ?? ''}`;\nshow();\nbutton('Default body', () => (s.stepTemplate = null));",
  },
);
