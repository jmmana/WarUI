import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F05',
  'Reorder by breakpoint',
  'Changes visual order per breakpoint while keeping source order logical. Accessibility is flagged.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '6';
      });
      cells[0]!.dataset.order = '3 md:1';
      cells[0]!.textContent = 'Cell 1 (last, then first at md)';
      cells[2]!.dataset.order = '1 md:2';
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(
          `${n}%: ${s.breakpoint}, first cell: ${s.getMeasurements().sort((a, b) => a.y - b.y || a.x - b.x)[0]!.key}`,
        );
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '6'; });\ncells[0]!.dataset.order = '3 md:1'; cells[0]!.textContent = 'Cell 1 (last, then first at md)';\ncells[2]!.dataset.order = '1 md:2';\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.breakpoint}, first cell: ${s.getMeasurements().sort((a, b) => a.y - b.y || a.x - b.x)[0]!.key}`); });",
  },
);
