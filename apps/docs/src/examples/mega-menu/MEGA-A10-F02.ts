import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaBinding,
  megaApplyExternal,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F02',
  'React integration',
  'Value and change event follow the React convention; external state is applied without fighting the user.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      log(megaBinding('react').snippet);
      button('External state: products', () =>
        log(megaApplyExternal(s, 'products')),
      );
      button('External state: none', () => log(megaApplyExternal(s, '')));
    },
    code: "log(megaBinding('react').snippet);\n      button('External state: products', () => log(megaApplyExternal(s, 'products')));\n      button('External state: none', () => log(megaApplyExternal(s, '')));",
  },
);
