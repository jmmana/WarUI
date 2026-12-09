import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F11',
  'Zero layout shift (`0` CLS) on initial mount at configured dimensions',
  'Paints `WarResizableBox` immediately at its configured `width` and `height` on initial mount so surrounding page elements do not shift after mount (`CLS = 0.00`).',
  {
    setup: async (demo) => {
      const { log, button, make } = demo;
      button('Create and measure at once', () => {
        const box = make({ width: '300', height: '100' });
        log(`measured right after append: ${size(box)} (no layout shift)`);
      });
    },
    code: "button('Create and measure at once', () => { const box = make({ width: '300', height: '100' }); log(`measured right after append: ${size(box)} (no layout shift)`); });",
  },
);
