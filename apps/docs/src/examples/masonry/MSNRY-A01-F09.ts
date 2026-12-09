import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F09',
  'Layout measurement and geometry API',
  'Provides methods and events that return the computed positions, sizes, and column heights after each layout pass, enabling external code to align other UI elements or implement custom overlays.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Read geometry of card 4', () => log(s.getItemGeometry(4)));
      button('Column heights', () => log(s.getColumnHeights().map(Math.round)));
      s.addEventListener('war-layout', (e) =>
        log('war-layout ' + (e as CustomEvent).detail.count + ' items'),
      );
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Read geometry of card 4', () => log(s.getItemGeometry(4)));\nbutton('Column heights', () => log(s.getColumnHeights().map(Math.round)));\ns.addEventListener('war-layout', (e) => log('war-layout ' + (e as CustomEvent).detail.count + ' items'));",
  },
);
