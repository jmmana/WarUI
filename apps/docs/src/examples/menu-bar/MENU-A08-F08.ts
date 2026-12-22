import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A08-F08',
  'Palettes',
  'A named palette sets the accent tokens and reports how readable it is.',
  {
    setup: async ({ bar, stage, log, button }) => {
      bar.palette = 'ocean';
      await bar.updateComplete;
      log(JSON.stringify(bar.paletteReport));
      void stage;
    },
    code: "bar.palette = 'ocean';\nawait bar.updateComplete;\nlog(JSON.stringify(bar.paletteReport));",
  },
);
