import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F06',
  'Windows High Contrast (`forced-colors: active`) adaptation',
  'Adapts `WarResizableBox` container borders, resize handles, grip affordances, and focus outlines to CSS system colors (`Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `ButtonBorder`, `Highlight`,',
  {
    attributes: [['forced-colors', 'active']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Forced colors on', () => {
        s.forcedColors = 'active';
        log('system colors');
      });
      button('Off', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "button('Forced colors on', () => { s.forcedColors = 'active'; log('system colors'); });\nbutton('Off', () => { s.forcedColors = 'auto'; });",
  },
);
