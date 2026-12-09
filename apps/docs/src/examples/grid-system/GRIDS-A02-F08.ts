import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F08',
  'Fluid gutters',
  'Scales gaps smoothly with the viewport between limits. Values are tokens.',
  {
    attributes: [['fluid-gap', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        const m = s.getMeasurements();
        log(`${n}%: gap ${m[1]!.x - m[0]!.x - m[0]!.width}px`);
      });
      button('Fixed gap', () => {
        s.fluidGap = false;
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; const m = s.getMeasurements(); log(`${n}%: gap ${m[1]!.x - m[0]!.x - m[0]!.width}px`); });\nbutton('Fixed gap', () => { s.fluidGap = false; });",
  },
);
