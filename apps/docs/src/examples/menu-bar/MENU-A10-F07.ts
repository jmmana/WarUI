import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F07',
  'Events',
  'All menu events are logged below.',
  {
    setup: ({ bar, stage, log, button }) => {
      button('Open File', () => void bar.openMenu('file'));
      void stage;
    },
    code: "button('Open File', () => void bar.openMenu('file'));",
  },
);
