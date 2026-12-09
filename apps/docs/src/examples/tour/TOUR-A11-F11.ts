import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F11',
  'Deterministic output and fake time',
  'An injected clock and a fixed locale make output repeatable.',
  {
    setup: ({ s, log, button, show }) => {
      s.clock = () => Date.parse('2027-01-01T00:00:00Z');
      s.locale = 'en-US';
      s.timeZone = 'UTC';
      show();
      button('Change', () => {
        if (!s.next()) s.start();
      });
      button('Timestamps', () =>
        log(
          `${s.format(new Date(s.getEventLog().at(-1)?.at ?? 0))} ${s.format(1234.5)}`,
        ),
      );
    },
    code: "s.clock = () => Date.parse('2027-01-01T00:00:00Z');\ns.locale = 'en-US';\ns.timeZone = 'UTC';\nshow();\nbutton('Change', () => { if (!s.next()) s.start(); });\nbutton('Timestamps', () => log(`${s.format(new Date(s.getEventLog().at(-1)?.at ?? 0))} ${s.format(1234.5)}`));",
  },
);
