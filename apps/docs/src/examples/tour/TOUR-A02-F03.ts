import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F03',
  'Arrow and connector',
  'An arrow or a connector line points from the card to the target, or neither.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Arrow', () => (s.arrow = 'arrow'));
      button('Line', () => (s.arrow = 'line'));
      button('None', () => (s.arrow = 'none'));
    },
    code: "show();\nbutton('Arrow', () => (s.arrow = 'arrow'));\nbutton('Line', () => (s.arrow = 'line'));\nbutton('None', () => (s.arrow = 'none'));",
  },
);
