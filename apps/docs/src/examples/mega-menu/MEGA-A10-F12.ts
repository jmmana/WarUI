import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaTestUtils } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F12',
  'Testing utilities per framework',
  'Helpers set data, interact and read state without depending on internal markup.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      button('Open products', async () => {
        log(await megaTestUtils.interact(s, 'open', 'products'));
      });
      button('Close', async () => {
        log(`value: "${await megaTestUtils.interact(s, 'close')}"`);
      });
      button('Read state', () =>
        log(JSON.stringify(megaTestUtils.state(s)).slice(0, 80)),
      );
    },
    code: "button('Open products', async () => { log(await megaTestUtils.interact(s, 'open', 'products')); });\n      button('Close', async () => { log(`value: \"${await megaTestUtils.interact(s, 'close')}\"`); });\n      button('Read state', () => log(JSON.stringify(megaTestUtils.state(s)).slice(0, 80)));",
  },
);
