import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F09',
  'Pause, resume and minimise',
  'The tour collapses to a bubble with a badge and resumes on the same step.',
  {
    setup: ({ s, log, button, show }) => {
      s.pausable = true;
      show();
      button('Next', () => s.next());
      button('pause()', () => {
        s.pause();
        log(s.getState());
      });
      button('resume()', () => s.resume());
    },
    code: "s.pausable = true;\nshow();\nbutton('Next', () => s.next());\nbutton('pause()', () => { s.pause(); log(s.getState()); });\nbutton('resume()', () => s.resume());",
  },
);
