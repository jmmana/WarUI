import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaApplyExternal } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F06',
  'Forms and state integration',
  'A form or store drives the open panel; applying the current value is a no-op and unknown ids are rejected.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      for (const value of ['products', 'products', '', 'missing'])
        button(`Apply "${value || 'empty'}"`, () =>
          log(`${value || 'empty'} -> ${megaApplyExternal(s, value)}`),
        );
    },
    code: "for (const value of ['products', 'products', '', 'missing']) button(`Apply \"${value || 'empty'}\"`, () => log(`${value || 'empty'} -> ${megaApplyExternal(s, value)}`));",
  },
);
