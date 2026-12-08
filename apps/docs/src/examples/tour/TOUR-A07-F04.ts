import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F04',
  'Screen-reader announcements',
  'Meaningful changes are announced through a polite live region, with adjustable verbosity.',
  {
    setup: ({ s, log, button, show }) => {
      s.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      show();
      button('Change', () => {
        if (!s.next()) s.start();
      });
      for (const level of ['off', 'normal'] as const)
        button(`Announce: ${level}`, () => (s.announceLevel = level));
    },
    code: "s.addEventListener('war-announce', (event) => log((event as CustomEvent<{ message: string }>).detail.message));\nshow();\nbutton('Change', () => { if (!s.next()) s.start(); });\nfor (const level of ['off', 'normal'] as const) button(`Announce: ${level}`, () => (s.announceLevel = level));",
  },
);
