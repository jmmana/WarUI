import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaBottomBarSplit } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A04-F07',
  'Bottom bar and app-style navigation',
  'On narrow screens the top level items move to a bottom bar; entries beyond the limit sit behind a More button.',
  {
    attributes: [
      ['mobile-mode', 'bottom'],
      ['collapse-below', '100000'],
    ],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      const ids = ['Home', 'Products', 'Pricing', 'Docs', 'About', 'Contact'];
      for (const max of [3, 4, 5])
        button(`Limit ${max}`, () => {
          s.moreItems = max;
          const { main, more } = megaBottomBarSplit(ids, max);
          log(`bar: ${main.join(', ')}; more: ${more.join(', ') || 'none'}`);
        });
    },
    code: "const ids = ['Home', 'Products', 'Pricing', 'Docs', 'About', 'Contact'];\n      for (const max of [3, 4, 5]) button(`Limit ${max}`, () => { s.moreItems = max; const { main, more } = megaBottomBarSplit(ids, max); log(`bar: ${main.join(', ')}; more: ${more.join(', ') || 'none'}`); });",
  },
);
