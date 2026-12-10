import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A11-F05',
  'Many instances',
  'Several bars on one page stay independent.',
  {
    setup: ({ bar, stage, log, button }) => {
      for (let i = 0; i < 4; i++) {
        const b = bar.cloneNode() as typeof bar;
        b.items = bar.items;
        stage.append(b);
      }
      log('5 bars');
      void stage;
    },
    code: "for (let i = 0; i < 4; i++) { const b = bar.cloneNode() as typeof bar; b.items = bar.items; stage.append(b); }\nlog('5 bars');",
  },
);
