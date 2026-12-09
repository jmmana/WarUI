import { warMasonryExample, slider } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F03',
  'Fluid gap scaling',
  'Gaps can be expressed as fluid values that grow or shrink with the container width, keeping visual density consistent across screen sizes.',
  {
    attributes: [
      ['fluid-gap', ''],
      ['gap-min', '4'],
      ['gap-max', '40'],
    ],
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        s.layout();
        log(
          `${n}%: gap ${Math.round(s.getItemGeometry(2)!.x - s.getItemGeometry(1)!.x - s.getItemGeometry(1)!.width)}px`,
        );
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; s.layout(); log(`${n}%: gap ${Math.round(s.getItemGeometry(2)!.x - s.getItemGeometry(1)!.x - s.getItemGeometry(1)!.width)}px`); });",
  },
);
