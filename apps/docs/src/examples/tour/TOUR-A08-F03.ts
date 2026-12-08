import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F03',
  'High-contrast theme',
  'A dedicated high-contrast theme with strong borders, independent of the system mode.',
  {
    setup: ({ s, button, show }) => {
      s.theme = 'high-contrast';
      show();
      button(
        'Toggle',
        () => (s.theme = s.theme === 'auto' ? 'high-contrast' : 'auto'),
      );
    },
    code: "s.theme = 'high-contrast';\nshow();\nbutton('Toggle', () => (s.theme = s.theme === 'auto' ? 'high-contrast' : 'auto'));",
  },
);
