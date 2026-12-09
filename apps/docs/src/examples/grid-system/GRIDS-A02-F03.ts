import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F03',
  'Container queries',
  'Responds to the container width rather than the viewport, so components adapt anywhere. Fallback exists.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '12 md:6';
      });
      slider(demo, 'Container %', 30, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(
          `container ${Math.round(s.getBoundingClientRect().width)}px, window ${innerWidth}px: ${s.breakpoint}`,
        );
      });
      button('Measure the viewport', () => {
        s.containerQuery = false;
        log('viewport: ' + s.breakpoint);
      });
      button('Measure the container', () => {
        s.containerQuery = true;
        log('container: ' + s.breakpoint);
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '12 md:6'; });\nslider(demo, 'Container %', 30, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`container ${Math.round(s.getBoundingClientRect().width)}px, window ${innerWidth}px: ${s.breakpoint}`); });\nbutton('Measure the viewport', () => { s.containerQuery = false; log('viewport: ' + s.breakpoint); });\nbutton('Measure the container', () => { s.containerQuery = true; log('container: ' + s.breakpoint); });",
  },
);
