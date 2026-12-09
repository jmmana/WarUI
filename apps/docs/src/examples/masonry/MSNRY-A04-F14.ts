import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F14',
  'Animation event hooks',
  'Fires well-defined events at the start, end and cancellation of any layout, enter or exit animation, allowing external code to synchronise side effects.',
  {
    attributes: [['animated', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Re-pack', () => {
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
      });
      log(
        'war-animation-start, war-animation-end and war-animation-cancel appear below.',
      );
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Re-pack', () => { s.columns = s.columns === 3 ? 2 : 3; s.layout(); });\nlog('war-animation-start, war-animation-end and war-animation-cancel appear below.');",
  },
);
