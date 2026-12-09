import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F09',
  'High contrast and forced colours',
  'Stays readable in forced-colours and high-contrast modes, with borders, markers, selection and focus drawn with system colours and no information carried by colour alone.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Forced colors on', () => {
        s.forcedColors = 'active';
        log('system colors and 2px borders');
      });
      button('Forced colors off', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "button('Forced colors on', () => { s.forcedColors = 'active'; log('system colors and 2px borders'); });\nbutton('Forced colors off', () => { s.forcedColors = 'auto'; });",
  },
);
