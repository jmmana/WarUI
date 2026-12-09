import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F03',
  'Programmatic open and close',
  'Open and close menus from code.',
  {
    setup: ({ bar, stage, log, button }) => {
      button('Open File', () => void bar.openMenu('file'));
      button('Close', () => void bar.close());
      void stage;
    },
    code: "button('Open File', () => void bar.openMenu('file'));\nbutton('Close', () => void bar.close());",
  },
);
