import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F08',
  'Live dimension readout badge (`showSizeBadge`)',
  'Supports an optional live dimension badge (`showSizeBadge`, such as `"never" | "while-resizing" | "always"`, default `"while-resizing"`) displaying current `width \u00d7 height` in pixels during resize int',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const m of ['never', 'while-resizing', 'always'] as const)
        button(m, () => {
          s.showSizeBadge = m;
          log('badge ' + m);
        });
      button('Drag with the badge', async () => {
        s.showSizeBadge = 'while-resizing';
        await drag(s, 'se', 30, 20);
      });
    },
    code: "for (const m of ['never', 'while-resizing', 'always'] as const) button(m, () => { s.showSizeBadge = m; log('badge ' + m); });\nbutton('Drag with the badge', async () => { s.showSizeBadge = 'while-resizing'; await drag(s, 'se', 30, 20); });",
  },
);
