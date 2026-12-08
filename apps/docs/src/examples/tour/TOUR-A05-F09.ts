import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F09',
  'Feedback at the end',
  'A closing question is passed to the host as an event; nothing is sent anywhere.',
  {
    setup: ({ s, show }) => {
      s.feedback = 'Was this helpful?';
      s.steps = [{ title: 'Only step' }];
      show();
    },
    code: "s.feedback = 'Was this helpful?';\ns.steps = [{ title: 'Only step' }];\nshow();",
  },
);
