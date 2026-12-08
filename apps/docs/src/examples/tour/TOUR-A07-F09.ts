import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F09',
  'High contrast and forced colours',
  'Forced-colour and high-contrast modes draw borders and focus with system colours.',
  {
    setup: ({ s, button, show }) => {
      show();
      button(
        'Preview forced colours styling',
        () => (s.forcedColors = 'active'),
      );
      button('High contrast theme', () => (s.theme = 'high-contrast'));
    },
    code: "show();\nbutton('Preview forced colours styling', () => (s.forcedColors = 'active'));\nbutton('High contrast theme', () => (s.theme = 'high-contrast'));",
  },
);
