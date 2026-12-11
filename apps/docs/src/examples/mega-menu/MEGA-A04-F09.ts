import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaSafeInsets } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A04-F09',
  'Safe areas and notches',
  'With safe-areas the bar and drawer padding never fall under a notch or home indicator.',
  {
    attributes: [['safe-areas', true]],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      for (const inset of [0, 24, 47])
        button(`Notch ${inset}px`, () => {
          const p = megaSafeInsets(8, { top: inset, bottom: inset });
          log(`padding top ${p.top}, bottom ${p.bottom}, left ${p.left}`);
        });
      log(`safe-areas attribute present: ${s.hasAttribute('safe-areas')}`);
    },
    code: "for (const inset of [0, 24, 47]) button(`Notch ${inset}px`, () => { const p = megaSafeInsets(8, { top: inset, bottom: inset }); log(`padding top ${p.top}, bottom ${p.bottom}, left ${p.left}`); });\n      log(`safe-areas attribute present: ${s.hasAttribute('safe-areas')}`);",
  },
);
