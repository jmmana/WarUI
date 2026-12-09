import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F11',
  'Scoped theming and inheritance',
  'Applies a theme to any part of a page, such as a card or a dialog, with nested overrides and portal content that still inherits from its owner, so everything matches. Only changed tokens are written.',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      button('Dark ancestor', () => {
        stage.setAttribute('data-war-theme', 'dark');
        log('theme comes from the nearest ancestor');
      });
      button('Light ancestor', () => {
        stage.setAttribute('data-war-theme', 'light');
      });
      button('Element overrides', () => {
        s.theme = 'dark';
        log('own theme wins: ' + s.resolvedTheme);
      });
    },
    code: "button('Dark ancestor', () => { stage.setAttribute('data-war-theme', 'dark'); log('theme comes from the nearest ancestor'); });\nbutton('Light ancestor', () => { stage.setAttribute('data-war-theme', 'light'); });\nbutton('Element overrides', () => { s.theme = 'dark'; log('own theme wins: ' + s.resolvedTheme); });",
  },
);
