import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaBinding,
  megaApplyExternal,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F05',
  'Blazor integration',
  '@bind-Value and OnChange mirror the open panel for Razor components.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      log(megaBinding('blazor').snippet);
      button('Bind value products', () =>
        log(megaApplyExternal(s, 'products')),
      );
      button('Bind same value again', () =>
        log(megaApplyExternal(s, s.value as string)),
      );
    },
    code: "log(megaBinding('blazor').snippet);\n      button('Bind value products', () => log(megaApplyExternal(s, 'products')));\n      button('Bind same value again', () => log(megaApplyExternal(s, s.value as string)));",
  },
);
