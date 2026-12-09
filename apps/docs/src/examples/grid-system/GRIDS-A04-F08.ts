import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F08',
  'Grid overlay and rulers',
  'Shows column overlays and rulers for design review and alignment. Debug only.',
  {
    attributes: [['overlay', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Hide overlay', () => {
        s.overlay = false;
      });
      button('Show overlay', () => {
        s.overlay = true;
      });
      button('8 columns', () => {
        s.columns = 8;
        log('overlay follows the columns');
      });
      button('12 columns', () => {
        s.columns = 12;
      });
    },
    code: "await s.updateComplete;\nbutton('Hide overlay', () => { s.overlay = false; });\nbutton('Show overlay', () => { s.overlay = true; });\nbutton('8 columns', () => { s.columns = 8; log('overlay follows the columns'); });\nbutton('12 columns', () => { s.columns = 12; });",
  },
);
