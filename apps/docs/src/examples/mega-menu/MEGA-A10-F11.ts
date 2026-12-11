import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaLazy } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F11',
  'Lazy loading and bundlers',
  'Feature modules load once, on first use; later calls reuse the same promise.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      let loads = 0;
      const load = megaLazy(() => Promise.resolve(++loads));
      button('Load feature', async () => {
        await load();
        log(`loads: ${loads}`);
      });
    },
    code: "let loads = 0;\n      const load = megaLazy(() => Promise.resolve(++loads));\n      button('Load feature', async () => { await load(); log(`loads: ${loads}`); });",
  },
);
