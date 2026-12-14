import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F11',
  'Announcements and help',
  'Announces opening, closing and position in plain language and offers a short help popover listing keys, with texts that can be translated. Announcements are polite.',
  {
    attributes: [['show-keymap', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-announce', (e) =>
        log(
          'announced: ' +
            (e as CustomEvent<{ message: string }>).detail.message,
        ),
      );
      button('Open a panel', () => {
        s.announceLevel = 'verbose';
        s.closeAll();
        s.open('products');
      });
      button('Read the keys', () =>
        log(
          Object.entries(s.keys)
            .map(([k, v]) => `${k}: ${v}`)
            .join('; '),
        ),
      );
    },
    code: "s.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent<{ message: string }>).detail.message));\nbutton('Open a panel', () => { s.announceLevel = 'verbose'; s.closeAll(); s.open('products'); });\nbutton('Read the keys', () => log(Object.entries(s.keys).map(([k, v]) => `${k}: ${v}`).join('; ')));",
  },
);
