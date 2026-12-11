import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaRegisterAs } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F10',
  'Portals and micro-frontends',
  'Each micro-frontend registers the menu under its own prefix so versions share a page without a tag clash.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      for (const prefix of ['shell', 'checkout'])
        button(`Register ${prefix}`, () => {
          log(megaRegisterAs(prefix));
        });
      button('Register shell again', () =>
        log(`${megaRegisterAs('shell')} (reused)`),
      );
    },
    code: "for (const prefix of ['shell', 'checkout']) button(`Register ${prefix}`, () => { log(megaRegisterAs(prefix)); });\n      button('Register shell again', () => log(`${megaRegisterAs('shell')} (reused)`));",
  },
);
