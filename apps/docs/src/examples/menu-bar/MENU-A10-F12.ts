import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F12',
  'Invalid brand report',
  'A bad brand colour is reported instead of throwing.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.brand = 'not a colour {';
      log(JSON.stringify(bar.brandReport));
      void stage;
    },
    code: "bar.brand = 'not a colour {';\nlog(JSON.stringify(bar.brandReport));",
  },
);
