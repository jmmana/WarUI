import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F04',
  'Screen-reader announcements',
  'Announces meaningful changes such as a new menu panel, a changed the menu items and panels or an error through a polite live region, grouping bursts into one message. Verbosity is adjustable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-announce', (e) =>
        log('announced: ' + (e as CustomEvent).detail.message),
      );
      button('Make a change', () => {
        s.toggle(s.value === 'products' ? 'solutions' : 'products');
      });
      for (const level of ['off', 'minimal', 'normal', 'verbose'] as const)
        button(level, () => {
          s.announceLevel = level;
          log('level ' + level);
        });
    },
    code: "s.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent).detail.message));\nbutton('Make a change', () => { s.toggle(s.value === 'products' ? 'solutions' : 'products'); });\nfor (const level of ['off', 'minimal', 'normal', 'verbose'] as const) button(level, () => { s.announceLevel = level; log('level ' + level); });",
  },
);
