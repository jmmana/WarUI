import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F07',
  'Scheduling and expiry',
  'A date window and a maximum view count limit when a tour appears.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => Date.parse('2027-06-15T12:00:00Z');
      const attempt = () => {
        const ok = s.start('', 'auto');
        log(ok ? 'shown' : s.blockedReason());
        s.stop();
      };
      button('Window June 2027 (UTC)', () => {
        s.schedule = {
          from: '2027-06-01T00:00:00Z',
          until: '2027-06-30T23:59:59Z',
        };
        attempt();
      });
      button('Window ended', () => {
        s.schedule = { until: '2027-01-01T00:00:00Z' };
        attempt();
      });
      button('At most 2 views', () => {
        s.schedule = null;
        s.maxViews = 2;
        attempt();
      });
    },
    code: "s.clock = () => Date.parse('2027-06-15T12:00:00Z');\nconst attempt = () => { const ok = s.start('', 'auto'); log(ok ? 'shown' : s.blockedReason()); s.stop(); };\nbutton('Window June 2027 (UTC)', () => { s.schedule = { from: '2027-06-01T00:00:00Z', until: '2027-06-30T23:59:59Z' }; attempt(); });\nbutton('Window ended', () => { s.schedule = { until: '2027-01-01T00:00:00Z' }; attempt(); });\nbutton('At most 2 views', () => { s.schedule = null; s.maxViews = 2; attempt(); });",
  },
);
