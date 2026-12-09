import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F02',
  'Configurable breakpoints',
  'Lets teams define breakpoint names and widths as tokens. Changes apply everywhere.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells.forEach((c) => {
        c.dataset.span = '12 md:6 lg:3';
      });
      button('Default breakpoints', () => {
        s.breakpoints = { sm: 480, md: 768, lg: 1024, xl: 1280 };
        log('md at 768');
      });
      button('Small breakpoints (md at 300)', () => {
        s.breakpoints = { sm: 150, md: 300, lg: 500, xl: 700 };
        log('md at 300, lg at 500');
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells.forEach((c) => { c.dataset.span = '12 md:6 lg:3'; });\nbutton('Default breakpoints', () => { s.breakpoints = { sm: 480, md: 768, lg: 1024, xl: 1280 }; log('md at 768'); });\nbutton('Small breakpoints (md at 300)', () => { s.breakpoints = { sm: 150, md: 300, lg: 500, xl: 700 }; log('md at 300, lg at 500'); });",
  },
);
