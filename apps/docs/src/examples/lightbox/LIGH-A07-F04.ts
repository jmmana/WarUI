import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F04',
  'Screen-reader announcements',
  'Slide changes are announced; the level is configurable.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log(
          `announce: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Next', () => {
        s.open();
        s.next();
      });
      for (const level of ['off', 'normal'] as const)
        button(level, () => {
          s.announceLevel = level;
        });
    },
    code: "s.addEventListener('war-announce', (event) => log(`announce: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Next', () => { s.open(); s.next(); });\nfor (const level of ['off', 'normal'] as const) button(level, () => { s.announceLevel = level; });",
  },
);
