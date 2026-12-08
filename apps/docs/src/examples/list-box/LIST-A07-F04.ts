import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F04',
  'Screen-reader announcements',
  'Changes are announced; bursts are grouped and the level is configurable.',
  {
    attributes: [
      ['label', 'Announcements'],
      ['multiple', true],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log(
          `announce: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Select two', () => {
        s.select('apple');
        s.select('pear');
      });
      for (const level of ['off', 'minimal', 'normal'] as const)
        button(level, () => {
          s.announceLevel = level;
        });
    },
    code: "s.addEventListener('war-announce', (event) => log(`announce: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Select two', () => { s.select('apple'); s.select('pear'); });\nfor (const level of ['off', 'minimal', 'normal'] as const) button(level, () => { s.announceLevel = level; });",
  },
);
