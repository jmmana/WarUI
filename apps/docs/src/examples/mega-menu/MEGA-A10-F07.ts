import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaPlainHtml,
  megaHydrationKey,
  megaHydrationMatches,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F07',
  'Server-side rendering and hydration',
  'The structure key is identical on server and client, so a mismatch is detected before hydrating.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      const key = megaHydrationKey(s.items);
      log(`server key: ${key}`);
      button('Compare with client', () =>
        log(
          `client matches: ${megaHydrationKey(s.items) === key && megaHydrationMatches(megaPlainHtml(s.items), s.items)}`,
        ),
      );
    },
    code: "const key = megaHydrationKey(s.items);\n      log(`server key: ${key}`);\n      button('Compare with client', () => log(`client matches: ${megaHydrationKey(s.items) === key && megaHydrationMatches(megaPlainHtml(s.items), s.items)}`));",
  },
);
