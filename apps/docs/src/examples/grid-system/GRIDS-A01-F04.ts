import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F04',
  'Auto-fit and auto-fill grids',
  'Creates as many columns as fit with a minimum width, so cards flow without breakpoints. Minimum is configurable.',
  {
    attributes: [['min-column-width', '140']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      slider(demo, 'Width %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(
          `${n}%: ${s.getMeasurements().filter((m) => m.y === 0).length} per row`,
        );
      });
      button('auto-fit', () => {
        s.fit = 'auto-fit';
      });
      button('auto-fill', () => {
        s.fit = 'auto-fill';
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\nslider(demo, 'Width %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.getMeasurements().filter((m) => m.y === 0).length} per row`); });\nbutton('auto-fit', () => { s.fit = 'auto-fit'; });\nbutton('auto-fill', () => { s.fit = 'auto-fill'; });",
  },
);
