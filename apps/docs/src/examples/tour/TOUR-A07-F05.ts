import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F05',
  'Data as text alternative',
  'The whole content is available as a structured text list, visible or screen-reader only.',
  {
    setup: ({ s, log, button, show }) => {
      s.textAlternative = 'visible';
      show();
      button('Screen readers only', () => (s.textAlternative = 'sr-only'));
      button('describe()', () => log(s.describe()));
    },
    code: "s.textAlternative = 'visible';\nshow();\nbutton('Screen readers only', () => (s.textAlternative = 'sr-only'));\nbutton('describe()', () => log(s.describe()));",
  },
);
