import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F05',
  'Click on dots to jump',
  'Dots jump to a step and show its title; jumping ahead can be blocked.',
  {
    setup: ({ s, button, show }) => {
      s.progress = 'dots';
      show();
      button('Allow jumping ahead', () => (s.jumpable = 'all'));
      button('Only visited', () => (s.jumpable = 'visited'));
    },
    code: "s.progress = 'dots';\nshow();\nbutton('Allow jumping ahead', () => (s.jumpable = 'all'));\nbutton('Only visited', () => (s.jumpable = 'visited'));",
  },
);
