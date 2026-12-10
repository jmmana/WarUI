import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F02',
  'Keyboard map',
  'Defines every key the WarMegaMenu responds to, so every action, such as to open a menu panel, can be done without a pointer, and publishes the list for help screens.',
  {
    attributes: [['show-keymap', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Show keys', () => {
        s.showKeymap = true;
      });
      button('Read keys', () =>
        log(
          Object.entries(s.keys)
            .map(([k, v]) => `${k}: ${v}`)
            .join('; '),
        ),
      );
      button('Disable Home', () => {
        s.keymap = { Home: '' };
        log('Home in keys: ' + ('Home' in s.keys));
      });
    },
    code: "button('Show keys', () => { s.showKeymap = true; });\nbutton('Read keys', () => log(Object.entries(s.keys).map(([k, v]) => `${k}: ${v}`).join('; ')));\nbutton('Disable Home', () => { s.keymap = { Home: '' }; log('Home in keys: ' + ('Home' in s.keys)); });",
  },
);
