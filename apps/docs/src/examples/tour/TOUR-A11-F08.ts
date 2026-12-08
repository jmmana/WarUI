import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F08',
  'Empty, loading and invalid data states',
  'Designed states for empty and loading content.',
  {
    setup: ({ s, button, show }) => {
      button('No steps', () => {
        s.steps = [];
        s.stop();
        show();
      });
      button('Loading', () => (s.loading = true));
      button('Loaded', () => (s.loading = false));
    },
    code: "button('No steps', () => { s.steps = []; s.stop(); show(); });\nbutton('Loading', () => (s.loading = true));\nbutton('Loaded', () => (s.loading = false));",
  },
);
