import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F04',
  'Hide and show by breakpoint',
  'Hides or shows items per breakpoint without removing them from the document order. Semantics are kept.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '4';
      });
      cells[0]!.dataset.hideBelow = 'md';
      cells[0]!.textContent = 'Hidden below md';
      cells[1]!.dataset.showAbove = 'md';
      cells[1]!.textContent = 'Shown above md';
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(
          `${n}%: ${s.breakpoint}, ${s.getMeasurements().length} cells shown`,
        );
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '4'; });\ncells[0]!.dataset.hideBelow = 'md'; cells[0]!.textContent = 'Hidden below md';\ncells[1]!.dataset.showAbove = 'md'; cells[1]!.textContent = 'Shown above md';\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.breakpoint}, ${s.getMeasurements().length} cells shown`); });",
  },
);
