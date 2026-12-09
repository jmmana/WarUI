import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F09',
  'Resize and container responsiveness',
  'Responds to its container size with a shared observer, redrawing only when size actually changes, and adapts labels and detail to the available space. Hidden containers do no work.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      slider(demo, 'Width %', 25, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(`${n}% wide`);
      });
    },
    code: "slider(demo, 'Width %', 25, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}% wide`); });",
  },
);
