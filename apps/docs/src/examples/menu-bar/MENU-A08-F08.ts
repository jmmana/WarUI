import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A08-F08',
  'Palettes',
  'A named palette sets the accent tokens and reports how readable it is.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.palette = 'ocean';
      void bar.getPaletteReport().then((r) => log(JSON.stringify(r)));
      void stage;
    },
    code: "bar.palette = 'ocean';\nlog(JSON.stringify(await bar.getPaletteReport()));",
  },
);
