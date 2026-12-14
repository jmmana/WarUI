import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F04',
  'Theming with tokens',
  'Styles bar, panel, links, headings, badges and overlays through tokens with light, dark and high contrast values, with no need to override internals. Themes can switch live.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      button('Dark teal', () => {
        s.style.setProperty('--war-mega-bg', '#0f2e2e');
        s.style.setProperty('--war-mega-fg', '#e6fffb');
        s.style.setProperty('--war-mega-accent', '#2dd4bf');
        s.open('products');
      });
      button('Square, wide', () => {
        s.style.setProperty('--war-mega-radius', '0');
        s.style.setProperty('--war-mega-panel-max', '80rem');
      });
      button('Reset', () => {
        for (const t of ['bg', 'fg', 'accent', 'radius', 'panel-max'])
          s.style.removeProperty('--war-mega-' + t);
      });
    },
    code: "button('Dark teal', () => { s.style.setProperty('--war-mega-bg', '#0f2e2e'); s.style.setProperty('--war-mega-fg', '#e6fffb'); s.style.setProperty('--war-mega-accent', '#2dd4bf'); s.open('products'); });\nbutton('Square, wide', () => { s.style.setProperty('--war-mega-radius', '0'); s.style.setProperty('--war-mega-panel-max', '80rem'); });\nbutton('Reset', () => { for (const t of ['bg', 'fg', 'accent', 'radius', 'panel-max']) s.style.removeProperty('--war-mega-' + t); });",
  },
);
