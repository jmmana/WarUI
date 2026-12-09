import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F01',
  'Design tokens',
  'Styles every visual detail from named tokens for colour, spacing, radius, border, typography and elevation, with documented defaults, cascading from the page, a theme or one element.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Change a token', () => {
        s.style.setProperty('--war-grid-system-gap', '2.5rem');
        log('--war-grid-system-gap = 2.5rem');
      });
      button('Reset', () => {
        s.style.removeProperty('--war-grid-system-gap');
      });
    },
    code: "button('Change a token', () => { s.style.setProperty('--war-grid-system-gap', '2.5rem'); log('--war-grid-system-gap = 2.5rem'); });\nbutton('Reset', () => { s.style.removeProperty('--war-grid-system-gap'); });",
  },
);
