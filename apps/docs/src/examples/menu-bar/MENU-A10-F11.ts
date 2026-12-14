import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F11',
  'Brand tokens as CSS',
  'brandTokensCss gives a stylesheet block to paste into an app.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.brand = '#00695c';
      log(bar.brandTokensCss);
      void stage;
    },
    code: "bar.brand = '#00695c';\nlog(bar.brandTokensCss);",
  },
);
