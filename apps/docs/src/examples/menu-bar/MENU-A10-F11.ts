import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F11',
  'Brand tokens as CSS',
  'brandTokensCss gives a stylesheet block to paste into an app.',
  {
    setup: async ({ bar, stage, log, button }) => {
      bar.brand = '#00695c';
      await bar.updateComplete;
      log(bar.brandTokensCss);
      void stage;
    },
    code: "bar.brand = '#00695c';\nawait bar.updateComplete;\nlog(bar.brandTokensCss);",
  },
);
