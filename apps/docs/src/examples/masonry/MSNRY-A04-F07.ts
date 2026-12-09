import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F07',
  'Flip-style position animation',
  'Uses the FLIP technique (First, Last, Invert, Play) so that layout animations remain smooth even when the browser would otherwise produce intermediate layout thrashing.',
  {
    attributes: [
      ['animated', ''],
      ['animation-duration', '450'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Reorder with FLIP', () => {
        s.reorder(0, 6);
      });
      log(
        'Each item records its old place, jumps to the new one and animates the difference with transforms only.',
      );
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Reorder with FLIP', () => { s.reorder(0, 6); });\nlog('Each item records its old place, jumps to the new one and animates the difference with transforms only.');",
  },
);
