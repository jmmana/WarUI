import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F13',
  'Performance metrics and instrumentation',
  'Optional hooks that report layout duration, item count, DOM node count and frame-time impact so that applications can monitor the masonry\u2019s cost in production.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('getDiagnostics()', () => log(s.getDiagnostics()));
      button('Layout count', () => log(`layouts: ${s.layoutCount}`));
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('getDiagnostics()', () => log(s.getDiagnostics()));\nbutton('Layout count', () => log(`layouts: ${s.layoutCount}`));",
  },
);
