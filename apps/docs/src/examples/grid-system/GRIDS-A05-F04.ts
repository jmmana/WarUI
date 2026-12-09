import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F04',
  'Screen-reader announcements',
  'Announces meaningful changes such as a new column, a changed the rows, columns and breakpoints or an error through a polite live region, grouping bursts into one message. Verbosity is adjustable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-announce', (e) =>
        log('announced: ' + (e as CustomEvent).detail.message),
      );
      button('Make a change', () => {
        s.move(0, 1);
      });
      for (const level of ['off', 'minimal', 'normal', 'verbose'] as const)
        button(level, () => {
          s.announceLevel = level;
          log('level ' + level);
        });
    },
    code: "s.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent).detail.message));\nbutton('Make a change', () => { s.move(0, 1); });\nfor (const level of ['off', 'minimal', 'normal', 'verbose'] as const) button(level, () => { s.announceLevel = level; log('level ' + level); });",
  },
);
