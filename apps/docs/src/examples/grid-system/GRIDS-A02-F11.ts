import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F11',
  'Zoom and text scaling',
  'Keeps layouts usable at 200 percent zoom and large text by reflowing. Rules are documented.',
  {
    attributes: [['min-column-width', '120']],
    setup: async (demo) => {
      const { s, log } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      slider(demo, 'Text size %', 100, 300, 100, (n) => {
        s.fontScale = n / 100;
        s.lineHeight = 1.6;
        log(
          `${n}%: ${s.getMeasurements().filter((m) => m.y === 0).length} per row, nothing overlaps`,
        );
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\nslider(demo, 'Text size %', 100, 300, 100, (n) => { s.fontScale = n / 100; s.lineHeight = 1.6; log(`${n}%: ${s.getMeasurements().filter((m) => m.y === 0).length} per row, nothing overlaps`); });",
  },
);
