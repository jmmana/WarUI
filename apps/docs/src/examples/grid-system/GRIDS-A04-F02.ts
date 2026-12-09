import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F02',
  'Drag to reorder cells',
  'Lets users reorder cells with a keyboard alternative and a change event. Layout updates smoothly.',
  {
    attributes: [
      ['reorderable', ''],
      ['show-keymap', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      (s.children[0] as HTMLElement).tabIndex = 0;
      button('Move first to third (method)', () => {
        s.move(0, 2);
        log(s.getLayout().order.join(', '));
      });
      log('Drag a cell onto another, or focus it and press Alt+Arrow.');
    },
    code: "await s.updateComplete;\n(s.children[0] as HTMLElement).tabIndex = 0;\nbutton('Move first to third (method)', () => { s.move(0, 2); log(s.getLayout().order.join(', ')); });\nlog('Drag a cell onto another, or focus it and press Alt+Arrow.');",
  },
);
