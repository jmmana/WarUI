import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F11',
  'Do not show again',
  'A checkbox hides the tour in future; help can still reopen it.',
  {
    setup: ({ s, log, button, show }) => {
      s.persistKey = 'tour-a03-f11';
      s.reset();
      s.dontShowAgain = true;
      show();
      button('Auto start', () =>
        log(s.checkAutoStart() ? 'shown' : s.blockedReason()),
      );
      button('Reopen from help', () => s.start());
    },
    code: "s.persistKey = 'tour-a03-f11';\ns.reset();\ns.dontShowAgain = true;\nshow();\nbutton('Auto start', () => log(s.checkAutoStart() ? 'shown' : s.blockedReason()));\nbutton('Reopen from help', () => s.start());",
  },
);
