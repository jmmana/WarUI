import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F06',
  'Resetting dimensions to initial configuration (`resetSize()`)',
  'Provides a clean reset method (`resetSize()`) that restores `WarResizableBox` back to its initial/configured `width` and `height` after interactive dragging or programmatic resizing.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Resize', async () => {
        await drag(s, 'se', 90, 60);
        log('resized ' + size(s));
      });
      button('resetSize()', () => {
        s.resetSize();
        log('reset ' + size(s));
      });
    },
    code: "button('Resize', async () => { await drag(s, 'se', 90, 60); log('resized ' + size(s)); });\nbutton('resetSize()', () => { s.resetSize(); log('reset ' + size(s)); });",
  },
);
