import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F01',
  'Next, back and finish buttons',
  'Next, Back and Finish change on the first and last step, and labels can be set.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Custom labels', () => {
        s.nextLabel = 'Continue';
        s.prevLabel = 'Previous';
        s.finishLabel = 'All done';
      });
      button('Spanish', () => (s.locale = 'es'));
    },
    code: "show();\nbutton('Custom labels', () => { s.nextLabel = 'Continue'; s.prevLabel = 'Previous'; s.finishLabel = 'All done'; });\nbutton('Spanish', () => (s.locale = 'es'));",
  },
);
