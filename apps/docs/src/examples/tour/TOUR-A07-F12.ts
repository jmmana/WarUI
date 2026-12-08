import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F12',
  'Descriptions of change over time',
  'describeChanges() says in words what changed since the last update.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Change', () => {
        if (!s.next()) s.start();
      });
      button('What changed?', () => log(s.describeChanges()));
    },
    code: "show();\nbutton('Change', () => { if (!s.next()) s.start(); });\nbutton('What changed?', () => log(s.describeChanges()));",
  },
);
