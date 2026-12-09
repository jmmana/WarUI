import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F02',
  'Smooth pointer & touch drag resizing (`war-resize-start`, `war-resize`, `war-resize-end`)',
  'Supports dragging resize handles with mouse, touch, or pointer events while emitting `war-resize-start` (`{ detail: { width, height, handle } }`), `war-resize` (`{ detail: { width, height, handle, del',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag with a mouse', async () => {
        await drag(s, 'se', 60, 40);
        log('mouse: ' + size(s));
      });
      button('Drag with touch', async () => {
        await drag(s, 'se', -50, -30, 'touch');
        log('touch: ' + size(s));
      });
      button('Drag with a pen', async () => {
        await drag(s, 'e', 30, 0, 'pen');
        log('pen: ' + size(s));
      });
    },
    code: "button('Drag with a mouse', async () => { await drag(s, 'se', 60, 40); log('mouse: ' + size(s)); });\nbutton('Drag with touch', async () => { await drag(s, 'se', -50, -30, 'touch'); log('touch: ' + size(s)); });\nbutton('Drag with a pen', async () => { await drag(s, 'e', 30, 0, 'pen'); log('pen: ' + size(s)); });",
  },
);
