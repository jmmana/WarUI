import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A08-F01',
  'Design tokens',
  'Styles every visual detail from named tokens for colour, spacing, radius, border, typography and elevation, with documented defaults, cascading from the page, a theme or one element.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Change a token', () => {
        s.style.setProperty('--war-mega-accent', 'rebeccapurple');
        log('--war-mega-accent = rebeccapurple');
      });
      button('Reset', () => {
        s.style.removeProperty('--war-mega-accent');
      });
    },
    code: "button('Change a token', () => { s.style.setProperty('--war-mega-accent', 'rebeccapurple'); log('--war-mega-accent = rebeccapurple'); });\nbutton('Reset', () => { s.style.removeProperty('--war-mega-accent'); });",
  },
);
