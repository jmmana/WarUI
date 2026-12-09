import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F04',
  'Screen-reader announcements',
  'Changes to the comparer are announced to screen readers.',
  {
    setup: ({ s, log, button }) => {
      s.announceLevel = 'verbose';
      s.addEventListener('war-announce', (event) =>
        log(
          `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
    },
    code: "s.announceLevel = 'verbose';\ns.addEventListener('war-announce', (event) => log(`announced: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });",
  },
);
