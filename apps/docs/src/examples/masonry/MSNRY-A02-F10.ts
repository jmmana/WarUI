import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F10',
  'Lazy item realisation',
  'With virtual on, items far outside the viewport are not rendered until they come near it.',
  {
    attributes: [
      ['virtual', ''],
      ['overscan', '200'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(
        `realised ${s.renderWindow.realised} of ${s.getColumnHeights().length} columns`,
      );
      button('Report window', () => log(JSON.stringify(s.renderWindow)));
      s.addEventListener('war-item-realised', (e) =>
        log(`realised ${e.detail.key}`),
      );
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`realised ${s.renderWindow.realised} of ${s.getColumnHeights().length} columns`);\nbutton('Report window', () => log(JSON.stringify(s.renderWindow)));\ns.addEventListener('war-item-realised', (e) => log(`realised ${e.detail.key}`));",
  },
);
