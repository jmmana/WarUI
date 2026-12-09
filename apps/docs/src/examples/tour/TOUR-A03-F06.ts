import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F06',
  'Step numbering and titles in the header',
  'The header shows the step number, a section name and the title.',
  {
    setup: ({ s, button, show }) => {
      s.showNumber = true;
      s.steps = s.steps.map((step, i) => ({
        ...step,
        section: i < 2 ? 'Basics' : 'Account',
      }));
      show();
      button('Next', () => s.next());
    },
    code: "s.showNumber = true;\ns.steps = s.steps.map((step, i) => ({ ...step, section: i < 2 ? 'Basics' : 'Account' }));\nshow();\nbutton('Next', () => s.next());",
  },
);
