import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F04',
  'Feature-flag and role gating',
  'Audience rules show a tour only to the right role and flag, with the reason otherwise.',
  {
    setup: ({ s, log, button }) => {
      s.audience = { role: 'admin', flag: 'beta' };
      button('As guest', () => {
        s.context = { role: 'guest' };
        log(s.start() ? 'shown' : s.blockedReason('', 'api'));
      });
      button('As beta admin', () => {
        s.context = { role: 'admin', flags: ['beta'] };
        log(s.start() ? 'shown' : s.blockedReason('', 'api'));
      });
    },
    code: "s.audience = { role: 'admin', flag: 'beta' };\nbutton('As guest', () => { s.context = { role: 'guest' }; log(s.start() ? 'shown' : s.blockedReason('', 'api')); });\nbutton('As beta admin', () => { s.context = { role: 'admin', flags: ['beta'] }; log(s.start() ? 'shown' : s.blockedReason('', 'api')); });",
  },
);
