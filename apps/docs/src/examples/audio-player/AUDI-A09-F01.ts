import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F01',
  "RTL mirroring with a left-to-right timeline",
  "Controls mirror in RTL while the timeline keeps its direction unless mirrored.",
  {
    props: {},
    run: async ({ s, u, q }) => {
      s.setAttribute('dir', 'rtl');
      await u();
      const track = q('.track');
      track.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
      const drag = async (x: number) => {
        track.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, bubbles: true }));
        track.dispatchEvent(new PointerEvent('pointerup', { clientX: x, bubbles: true }));
        await u();
      };
      await drag(25);
      s.mirrorTimeline = true;
      await u();
      await drag(25);
      s.setAttribute('dir', 'auto');
      s.locale = 'ar';
      await u();
    },
    code: "s.setAttribute('dir', 'rtl');\nawait u();\nconst track = q('.track');\ntrack.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;\nconst drag = async (x: number) => {\n  track.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, bubbles: true }));\n  track.dispatchEvent(new PointerEvent('pointerup', { clientX: x, bubbles: true }));\n  await u();\n};\nawait drag(25);\ns.mirrorTimeline = true;\nawait u();\nawait drag(25);\ns.setAttribute('dir', 'auto');\ns.locale = 'ar';\nawait u();",
  },
);
