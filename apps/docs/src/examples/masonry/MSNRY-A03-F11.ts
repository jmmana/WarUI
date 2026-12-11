import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F11',
  'Viewport unit and dynamic viewport handling',
  'useVisualViewport measures the visual viewport, so pinch-zoom and mobile toolbars change the columns correctly.',
  {
    attributes: [
      ['breakpoint-source', 'viewport'],
      ['use-visual-viewport', ''],
      ['min-column-width', '160'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(
        `visual width ${Math.round(window.visualViewport?.width ?? window.innerWidth)}, columns ${s.columnCount}`,
      );
      button('Use layout viewport', () => {
        s.useVisualViewport = false;
        s.layout();
        log(`columns ${s.columnCount}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`visual width ${Math.round(window.visualViewport?.width ?? window.innerWidth)}, columns ${s.columnCount}`);\nbutton('Use layout viewport', () => { s.useVisualViewport = false; s.layout(); log(`columns ${s.columnCount}`); });",
  },
);
