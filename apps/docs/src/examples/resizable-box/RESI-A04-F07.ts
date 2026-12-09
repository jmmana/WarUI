import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F07',
  'Live dimension inspection getters (`getWidth()`, `getHeight()`, `isResizing()`)',
  'Exposes clean read helpers (`getWidth()`, `getHeight()`, `isResizing()`) on `WarResizableBox` so callers, layout inspectors, and tests can read resolved numeric/string dimensions and active drag state',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-resize', () =>
        log(
          `resizing=${s.isResizing()} width=${s.getWidth()} height=${s.getHeight()}`,
        ),
      );
      button('Drag', async () => {
        await drag(s, 'se', 30, 20);
        log(`after: resizing=${s.isResizing()}`);
      });
    },
    code: "s.addEventListener('war-resize', () => log(`resizing=${s.isResizing()} width=${s.getWidth()} height=${s.getHeight()}`));\nbutton('Drag', async () => { await drag(s, 'se', 30, 20); log(`after: resizing=${s.isResizing()}`); });",
  },
);
