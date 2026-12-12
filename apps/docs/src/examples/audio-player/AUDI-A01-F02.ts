import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F02',
  "Timeline scrubber with hover preview",
  "A slider timeline that seeks live or on release and shows the time under the pointer.",
  {
    props: { scrubMode: 'live' },
    run: async ({ s, u, q }) => {
      s.seekFraction(0.5);
      await u();
      const track = q('.track');
      track.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, bubbles: true }));
      await u();
      s.seek(500);
    },
    code: "\ns.seekFraction(0.5);\nawait u();\nconst track = q('.track');\ntrack.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, bubbles: true }));\nawait u();\ns.seek(500);\n",
  },
);
