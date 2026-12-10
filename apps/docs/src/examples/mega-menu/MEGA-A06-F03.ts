import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F03',
  'Bar styles and orientations',
  'Offers horizontal and vertical bars, centred or spread items, and compact or tall heights, with underline, pill and filled item styles that follow tokens. Orientation can change live.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const st of ['plain', 'underline', 'pills'] as const)
        button(st, () => {
          s.barStyle = st;
          s.open('products');
          log('bar style ' + st);
        });
      button('Horizontal', () => {
        s.orientation = 'horizontal';
      });
      button('Vertical', () => {
        s.orientation = 'vertical';
        log('vertical bar');
      });
    },
    code: "for (const st of ['plain', 'underline', 'pills'] as const) button(st, () => { s.barStyle = st; s.open('products'); log('bar style ' + st); });\nbutton('Horizontal', () => { s.orientation = 'horizontal'; });\nbutton('Vertical', () => { s.orientation = 'vertical'; log('vertical bar'); });",
  },
);
