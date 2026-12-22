import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A08-F07',
  'Brand theming',
  'One brand colour produces the whole bar theme and a contrast report.',
  {
    setup: async ({ bar, stage, log, button }) => {
      bar.brand = '#6a1b9a';
      await bar.updateComplete;
      log('brand ok: ' + bar.brandReport?.ok);
      void stage;
    },
    code: "bar.brand = '#6a1b9a';\nawait bar.updateComplete;\nlog('brand ok: ' + bar.brandReport?.ok);",
  },
);
