import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaPlainHtml,
  megaHydrationKey,
  megaHydrationMatches,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A06-F08',
  'Server rendering and no-script use',
  'The server emits a plain list from the same model; the client checks it matches before hydrating.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      const server = megaPlainHtml(s.items);
      button('Hydrate with same model', () =>
        log(
          `match: ${megaHydrationMatches(server, s.items)} key: ${megaHydrationKey(s.items).slice(0, 40)}`,
        ),
      );
      button('Hydrate after change', () => {
        const changed = s.items.slice(1);
        log(`match: ${megaHydrationMatches(server, changed)}`);
      });
    },
    code: "const server = megaPlainHtml(s.items);\n      button('Hydrate with same model', () => log(`match: ${megaHydrationMatches(server, s.items)} key: ${megaHydrationKey(s.items).slice(0, 40)}`));\n      button('Hydrate after change', () => { const changed = s.items.slice(1); log(`match: ${megaHydrationMatches(server, changed)}`); });",
  },
);
