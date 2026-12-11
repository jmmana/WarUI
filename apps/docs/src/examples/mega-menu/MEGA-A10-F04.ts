import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaBinding,
  megaApplyExternal,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F04',
  'Vue integration',
  'v-model binds the open panel and @change reports user changes.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      log(megaBinding('vue').snippet);
      button('v-model = products', () => log(megaApplyExternal(s, 'products')));
      button('v-model = empty', () => log(megaApplyExternal(s, '')));
    },
    code: "log(megaBinding('vue').snippet);\n      button('v-model = products', () => log(megaApplyExternal(s, 'products')));\n      button('v-model = empty', () => log(megaApplyExternal(s, '')));",
  },
);
