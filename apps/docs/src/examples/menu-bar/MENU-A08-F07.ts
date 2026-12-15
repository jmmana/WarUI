import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A08-F07',
  'Brand theming',
  'One brand colour produces the whole bar theme and a contrast report.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.brand = '#6a1b9a';
      void bar.getBrandReport().then((r) => log('brand ok: ' + r?.ok));
      void stage;
    },
    code: "bar.brand = '#6a1b9a';\nlog('brand ok: ' + (await bar.getBrandReport())?.ok);",
  },
);
