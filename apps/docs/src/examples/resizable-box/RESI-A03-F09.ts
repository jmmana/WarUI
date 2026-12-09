import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F09',
  'Nested `WarResizableBox` containers without event or drag collision',
  "Supports placing a `WarResizableBox` inside another `WarResizableBox` so dragging an inner handle only resizes the inner box without accidentally dragging the outer box's handles.",
  {
    setup: async (demo) => {
      const { s, log, button, make } = demo;
      s.width = 420;
      s.height = 260;
      const inner = make({ width: '160', height: '90', handles: 'se' });
      s.replaceChildren(inner);
      button('Drag the inner box', async () => {
        await drag(inner, 'se', 40, 20);
        log(`inner ${size(inner)}, outer ${size(s)}`);
      });
      button('Drag the outer box', async () => {
        await drag(s, 'se', 30, 30);
        log(`inner ${size(inner)}, outer ${size(s)}`);
      });
    },
    code: "s.width = 420; s.height = 260;\nconst inner = make({ width: '160', height: '90', handles: 'se' });\ns.replaceChildren(inner);\nbutton('Drag the inner box', async () => { await drag(inner, 'se', 40, 20); log(`inner ${size(inner)}, outer ${size(s)}`); });\nbutton('Drag the outer box', async () => { await drag(s, 'se', 30, 30); log(`inner ${size(inner)}, outer ${size(s)}`); });",
  },
);
