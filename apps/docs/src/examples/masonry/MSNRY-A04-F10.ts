import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F10',
  'Spring and physics-based motion',
  'spring replaces the easing curve with a damped spring sampled from stiffness, damping and mass.',
  {
    attributes: [
      ['animated', ''],
      ['spring', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Stiff', () => {
        s.stiffness = 400;
        s.damping = 30;
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log('stiff');
      });
      button('Bouncy', () => {
        s.stiffness = 120;
        s.damping = 8;
        s.columns = s.columns === 3 ? 2 : 3;
        s.layout();
        log('bouncy');
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Stiff', () => { s.stiffness = 400; s.damping = 30; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log('stiff'); });\nbutton('Bouncy', () => { s.stiffness = 120; s.damping = 8; s.columns = s.columns === 3 ? 2 : 3; s.layout(); log('bouncy'); });",
  },
);
