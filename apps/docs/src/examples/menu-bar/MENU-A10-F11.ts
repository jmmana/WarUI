import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F11',
  'Brand tokens as CSS',
  'getBrandTokensCss() gives a stylesheet block to paste into an app.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.brand = '#00695c';
      void bar.getBrandTokensCss().then(log);
      void stage;
    },
    code: "bar.brand = '#00695c';\nlog(await bar.getBrandTokensCss());",
  },
);
