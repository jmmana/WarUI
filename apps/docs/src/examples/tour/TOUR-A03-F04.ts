import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F04',
  'Keyboard navigation',
  'Arrow keys, Enter, Home, End and Escape drive the tour from the focused card; keys are configurable.',
  {
    setup: ({ s, log, button, show }) => {
      s.showKeymap = true;
      show();
      button('Use N for next', () => {
        s.keymap = { n: 'next', ArrowRight: '' };
        log(s.keys);
      });
    },
    code: "s.showKeymap = true;\nshow();\nbutton('Use N for next', () => { s.keymap = { n: 'next', ArrowRight: '' }; log(s.keys); });",
  },
);
