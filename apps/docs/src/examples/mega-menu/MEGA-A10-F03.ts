import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaBinding,
  megaApplyExternal,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F03',
  'Angular integration',
  'Property and output bindings use value and valueChange; external state is applied through the same helper.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      log(megaBinding('angular').snippet);
      button('External state: products', () =>
        log(megaApplyExternal(s, 'products')),
      );
      button('External state: unknown', () =>
        log(megaApplyExternal(s, 'missing')),
      );
    },
    code: "log(megaBinding('angular').snippet);\n      button('External state: products', () => log(megaApplyExternal(s, 'products')));\n      button('External state: unknown', () => log(megaApplyExternal(s, 'missing')));",
  },
);
