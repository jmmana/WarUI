import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F01',
  'Automatic RTL layout mirroring',
  'When the direction is RTL, columns pack from right to left, gaps are mirrored, and horizontal navigation follows the reading direction.',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      await s.updateComplete;
      stage.setAttribute('dir', 'ltr');
      button('Right to left', () => {
        stage.setAttribute('dir', 'rtl');
        s.layout();
        log(`rtl: card 1 at x=${Math.round(s.getItemGeometry(1)!.x)}`);
      });
      button('Left to right', () => {
        stage.setAttribute('dir', 'ltr');
        s.layout();
        log(`ltr: card 1 at x=${Math.round(s.getItemGeometry(1)!.x)}`);
      });
    },
    code: "await s.updateComplete;\nstage.setAttribute('dir', 'ltr');\nbutton('Right to left', () => { stage.setAttribute('dir', 'rtl'); s.layout(); log(`rtl: card 1 at x=${Math.round(s.getItemGeometry(1)!.x)}`); });\nbutton('Left to right', () => { stage.setAttribute('dir', 'ltr'); s.layout(); log(`ltr: card 1 at x=${Math.round(s.getItemGeometry(1)!.x)}`); });",
  },
);
